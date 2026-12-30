import type { PythonSampleTab } from '@/components/code-sample-tabs';

export type SampleDefinition = Omit<PythonSampleTab, 'highlightedCode'> & {
  command: string;
  fileName: string;
  source: string;
};

export const openApiRoute = `from orionis.http import response
from orionis.schemas import Schema
from orionis.support.facades import Route


class Order(Schema):
    quantity: int


class Quote(Schema):
    total_cents: int


async def quote(order: Order) -> Quote:
    total = order.quantity * 250
    return response.schema(Quote(total_cents=total))


Route.post("/quote", quote).document(
    visibility="public", security=(),
)`;

export const codeSamples: SampleDefinition[] = [
  {
    id: 'http',
    guide: 'getting-started/quick-start',
    label: 'HTTP',
    fileName: 'app/http/controllers/quote_controller.py',
    command: 'make:http-controller quote --api',
    source: 'http_controller.stub',
    code: `from orionis.http import JSONResponse, response
from orionis.http.base import BaseController


class PriceService:
    def total(self, quantity: int) -> int:
        return quantity * 250


class QuoteController(BaseController):
    async def show(self, quantity: int, prices: PriceService) -> JSONResponse:
        return response.json({
            "quantity": quantity,
            "total_cents": prices.total(quantity),
        })

# routes/api.py
# from orionis.support.facades import Route
# from app.http.controllers.quote_controller import QuoteController
# Route.get("/api/quotes/{quantity:int}", [QuoteController, "show"])
# GET /api/quotes/3 → {"quantity": 3, "total_cents": 750}`,
  },
  {
    id: 'httpClient',
    guide: 'http-client',
    label: 'HTTP client',
    fileName: 'app/http/controllers/catalog_controller.py',
    command: 'make:http-controller catalog --api',
    source: 'http_controller.stub',
    code: `from orionis.http import JSONResponse, response
from orionis.http.base import BaseController
from orionis.http.client.contracts.manager import IHttpManager


class CatalogController(BaseController):

    async def index(self, http: IHttpManager) -> JSONResponse:
        catalog = http.client("catalog").acceptJson()
        result = await catalog.query("/products", json={"in_stock": True})
        return response.json(result.throw().json())

# .env — replace the example origin with your catalog's URL
# HTTP_CLIENT_ALLOWED_ORIGINS="list:['https://catalog.example.com']"
# HTTP_CLIENT_CLIENTS="dict:{'catalog': {'base_url': 'https://catalog.example.com'}}"

# routes/api.py
# from orionis.support.facades import Route
# from app.http.controllers.catalog_controller import CatalogController
# Route.get("/api/catalog", [CatalogController, "index"])`,
  },
  {
    id: 'realtime',
    guide: 'realtime/groups-and-deployment',
    label: 'Realtime',
    fileName: 'app/realtime/hubs/notification_hub.py',
    command: 'make:realtime-hub notification',
    source: 'realtime_hub.stub',
    code: `from orionis.realtime import Hub, remote


class NotificationHub(Hub):

    @remote
    async def announce(self, text: str) -> int:
        delivery = await self.clients.others.send("announcement", text)
        return delivery.sent

# routes/websocket.py
# from orionis.support.facades import Route
# from app.realtime.hubs.notification_hub import NotificationHub
# Route.hub("/realtime/notifications", NotificationHub)`,
  },
  {
    id: 'websocket',
    guide: 'realtime/websocket',
    label: 'WebSocket',
    fileName: 'app/realtime/sockets/echo_socket.py',
    command: 'make:realtime-socket echo',
    source: 'realtime_socket.stub',
    code: `from orionis.http import WebSocket, WebSocketDisconnected


class EchoSocket:

    async def __call__(self, socket: WebSocket) -> None:
        try:
            await socket.accept()
            while True:
                message = await socket.receiveText()
                await socket.sendText(message)
        except WebSocketDisconnected:
            return
        finally:
            await socket.close()

# routes/websocket.py
# from orionis.support.facades import Route
# from app.realtime.sockets.echo_socket import EchoSocket
# Route.websocket("/ws/echo", EchoSocket)`,
  },
  {
    id: 'sse',
    guide: 'realtime/streaming-and-sse',
    label: 'SSE',
    fileName: 'app/http/controllers/progress_controller.py',
    command: 'make:http-controller progress --invoke',
    source: 'http_controller.stub',
    code: `import asyncio
from collections.abc import AsyncIterator
from orionis.http import EventStreamResponse, ServerSentEvent, response
from orionis.http.base import BaseController


class ProgressController(BaseController):

    async def __call__(self) -> EventStreamResponse:
        async def events() -> AsyncIterator[ServerSentEvent]:
            for percent in (25, 50, 75, 100):
                await asyncio.sleep(0.5)
                yield ServerSentEvent(event="progress", data=str(percent))
            yield ServerSentEvent(event="done", data="complete")

        return response.eventStream(events())

# routes/api.py
# from orionis.support.facades import Route
# from app.http.controllers.progress_controller import ProgressController
# Route.get("/progress", ProgressController)`,
  },
  {
    id: 'orm',
    guide: 'orm/models-and-attributes',
    label: 'ORM',
    fileName: 'app/models/customer.py',
    command: 'make:model customer',
    source: 'model.stub',
    code: `from typing import ClassVar
from orionis.orm import Integer, Model, String


class Customer(Model):
    id = Integer().primary().autoIncrement()
    name = String(120)
    status = String(50).default("active")
    email = String(255).unique()

    fillable: ClassVar[list[str]] = ["name", "email"]
    timestamps = False


async def active_customers():
    return await Customer.where("status", "active").get()`,
  },
  {
    id: 'cache',
    guide: 'cache/caching-values',
    label: 'Cache',
    fileName: 'app/http/controllers/user_stats_controller.py',
    command: 'make:http-controller user_stats --invoke --api',
    source: 'http_controller.stub',
    code: `from app.models.user import User
from orionis.cache.contracts import ICacheManager
from orionis.http import JSONResponse
from orionis.http.base import BaseController


class UserStatsController(BaseController):

    async def __call__(self, cache: ICacheManager) -> JSONResponse:
        async def count_users() -> int:
            return await User.query().count()

        total = await cache.remember("users:count", 60, count_users)
        return JSONResponse({"users": total})

# routes/api.py
# from orionis.support.facades import Route
# from app.http.controllers.user_stats_controller import UserStatsController
# Route.get("/api/users/count", UserStatsController)`,
  },
  {
    id: 'queues',
    guide: 'queues/jobs-and-dispatch',
    label: 'Queues',
    fileName: 'app/jobs/process_invoice_job.py',
    command: 'make:job process_invoice',
    source: 'job.stub',
    code: `from typing import ClassVar
from orionis.logging.contracts.logger import ILogger
from orionis.queues import BaseJob
from orionis.support.facades import Queue


class ProcessInvoiceJob(BaseJob):

    __slots__ = ("record_id",)

    record_id: int
    tries: ClassVar[int] = 3

    def __init__(self, record_id: int) -> None:
        self.record_id = record_id

    async def handle(self, logger: ILogger) -> None:
        logger.info(f"Processing invoice {self.record_id}.")


async def submit_invoice(record_id: int) -> str:
    return await Queue.dispatch(
        ProcessInvoiceJob(record_id),
        unique_id=f"invoice:{record_id}",
        timeout=30,
        retry_after=90,
        backoff=(5, 240),
    ).onConnection("database")`,
  },
  {
    id: 'mcp',
    guide: 'mcp/servers-and-routes',
    label: 'MCP',
    fileName: 'app/mcp/servers/orionis_server.py',
    command: 'make:mcp-server orionis',
    source: 'mcp_server.stub',
    code: `from orionis.mcp import McpResponse, Server, Tool
from orionis.schemas import Schema


class EchoInput(Schema):
    message: str


class EchoTool(Tool[EchoInput]):
    name = "echo"
    description = "Repeat a message."
    input = EchoInput

    async def handle(self, payload: EchoInput) -> McpResponse:
        return McpResponse.text(payload.message)


class OrionisServer(Server):

    name = "Orionis Server"
    version = "1.0.0"
    instructions = "Call echo with a message."
    tools = (EchoTool,)

# routes/ai.py
# from orionis.support.facades import Mcp
# from app.mcp.servers.orionis_server import OrionisServer
# Mcp.web("/mcp/echo", OrionisServer)`,
  },
  {
    id: 'console',
    guide: 'console/commands-and-arguments',
    label: 'Console',
    fileName: 'app/console/commands/greet_command.py',
    command: 'make:console-command greet --signature app:greet',
    source: 'console_command.stub',
    code: `from typing import ClassVar
from orionis.console import Argument
from orionis.console.base import BaseCommand


class GreetCommand(BaseCommand):

    signature: str = "app:greet"
    description: str = "Greet a developer."
    arguments: ClassVar[list[Argument]] = [
        Argument(
            name_or_flags="name",
            help="Developer name.",
        ),
    ]

    async def handle(self) -> None:
        self.success(f"Hello, {self.getArgument('name')}!")

# uv run orionis app:greet Ada`,
  },
  {
    id: 'middleware',
    guide: 'http/middleware',
    label: 'Middleware',
    fileName: 'app/http/middleware/powered_by_middleware.py',
    command: 'make:http-middleware powered_by',
    source: 'http_middleware.stub',
    code: `from orionis.http import BaseMiddleware, NextCallable
from orionis.http import Request, Response


class PoweredByMiddleware(BaseMiddleware):

    async def handle(
        self,
        request: Request,
        call_next: NextCallable,
    ) -> Response:
        response = await call_next()
        response.setHeader("X-Powered-By", "Orionis")
        return response

# bootstrap/app.py — before app.create()
# from app.http.middleware.powered_by_middleware import PoweredByMiddleware
# app.withMiddleware(PoweredByMiddleware)`,
  },
  {
    id: 'mail',
    guide: 'mail/composing-mail',
    label: 'Mail',
    fileName: 'app/notifications/welcome_mail.py',
    command: 'make:mail welcome',
    source: 'mail.stub',
    code: `from orionis.mail import Content, Envelope, Mailable
from orionis.support.facades import Mail


class WelcomeMail(Mailable):

    def envelope(self) -> Envelope:
        return Envelope(subject="Welcome aboard")

    def content(self) -> Content:
        return Content(
            text="Your next great idea starts with Orionis.",
            html="<h1>Welcome to Orionis.</h1>",
        )


async def save_welcome(email: str) -> None:
    manager = await Mail.resolve()
    await (
        manager.mailer("file")
        .fromAddress("notifications@example.com", "Example App")
        .to(email)
        .send(WelcomeMail)
    )`,
  },
  {
    id: 'tests',
    guide: 'testing/writing-and-running-tests',
    label: 'Tests',
    fileName: 'tests/test_quote.py',
    command: 'make:test quote',
    source: 'test.stub',
    code: `from orionis.test import TestCase
from app.http.controllers.quote_controller import PriceService


class TestQuote(TestCase):
    def testThreeItems(self, prices: PriceService) -> None:
        self.assertEqual(prices.total(3), 750)

    def testFourItems(self, prices: PriceService) -> None:
        self.assertEqual(prices.total(4), 1000)

# uv run orionis tests --start-dir tests/test_quote.py`,
  },
  {
    id: 'migrations',
    guide: 'database/migrations',
    label: 'Migrations',
    fileName: 'database/migrations/mYYYYMMDDHHMMSS_create_customers_table.py',
    command: 'make:database-migration create_customers_table',
    source: 'database_migration.stub',
    code: `from orionis.database import Migration
from orionis.support.facades import Schema


class CreateCustomersTable(Migration):

    async def up(self) -> None:
        async with Schema.create("customers") as table:
            table.id()
            table.string("name", 120)
            table.string("status", 50).default("active")
            table.string("email", 255).unique()

    async def down(self) -> None:
        await Schema.drop("customers")`,
  },
  {
    id: 'facades',
    guide: 'application/container/facades',
    label: 'Facades',
    fileName: 'app/facades/my_service.py',
    command: 'make:facade my_service --accessor my-service',
    source: 'facade.stub',
    code: `from orionis.container.facades import Facade


class MyService(Facade):

    @classmethod
    def getFacadeAccessor(cls) -> str:
        return "my-service"

# app/providers/app_service_provider.py — AppServiceProvider.register()
# from app.http.controllers.quote_controller import PriceService
# self.app.singleton(None, PriceService, alias="my-service")

# from app.facades.my_service import MyService
# total_cents = await MyService.total(3)  # 750`,
  },
];
