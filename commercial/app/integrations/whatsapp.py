"""WhatsApp Business Cloud API: send a Flow message and plain text. POST /<version>/<phone_number_id>/messages."""
import httpx

from app.config import Settings
from app.integrations.http import request


class WhatsApp:
    def __init__(self, s: Settings, client: httpx.AsyncClient):
        self.s, self.client = s, client

    @property
    def configured(self) -> bool:
        s = self.s
        return all([s.whatsapp_access_token, s.whatsapp_phone_number_id, s.meta_graph_api_version, s.meta_app_secret])

    async def _send(self, to: str, payload: dict) -> None:
        s = self.s
        await request(self.client, "whatsapp", "POST",
                      f"https://graph.facebook.com/{s.meta_graph_api_version}/{s.whatsapp_phone_number_id}/messages",
                      headers={"Authorization": f"Bearer {s.whatsapp_access_token}"},
                      json={"messaging_product": "whatsapp", "recipient_type": "individual", "to": to, **payload})

    async def send_text(self, to: str, body: str) -> None:
        await self._send(to, {"type": "text", "text": {"body": body, "preview_url": False}})

    async def send_flow(self, to: str, flow_token: str) -> None:
        await self._send(to, flow_message(
            self.s.whatsapp_flow_id, flow_token, self.s.whatsapp_flow_cta,
            "Hola, gracias por escribir a VERK. Cuéntanos de tu negocio y agenda una reunión de 20 minutos por "
            "Google Meet, sin salir de WhatsApp.", {"flow_action": "navigate",
                                                    "flow_action_payload": {"screen": "DATOS"}}))

    async def send_manage_flow(self, to: str, flow_token: str, when: str) -> None:
        """The prospect already has a meeting: offer to reschedule or cancel it (manage_flow.json, INIT → GESTION)."""
        await self._send(to, flow_message(
            self.s.whatsapp_manage_flow_id, flow_token, "Ver mi reunión",
            f"Hola, ya tienes una reunión con VERK el {when}. Desde aquí puedes cambiarla o cancelarla.",
            {"flow_action": "data_exchange"}))

    async def send_template(self, to: str, name: str, params: list[str], flow_token: str | None = None) -> None:
        """Approved template: outside the 24 h customer-service window only templates are delivered. Body params
        must be single-line (Meta rejects newlines in template parameters)."""
        components = [{"type": "body", "parameters": [{"type": "text", "text": " ".join(p.split())}
                                                       for p in params]}]
        if flow_token:
            components.append({"type": "button", "sub_type": "flow", "index": "0",
                               "parameters": [{"type": "action", "action": {"flow_token": flow_token}}]})
        await self._send(to, {"type": "template", "template": {
            "name": name, "language": {"code": self.s.whatsapp_template_language}, "components": components}})

    async def send_reschedule(self, to: str, first_name: str, when: str, flow_token: str) -> None:
        """Template body {{1}} = first name, {{2}} = original date/time; FLOW button (index 0) bound to the reschedule
        Flow with flow_action=data_exchange. See docs/META_SETUP.md §7."""
        await self.send_template(to, self.s.whatsapp_reschedule_template, [first_name, when], flow_token)

    async def notify(self, to: str, text: str, template: str, params: list[str]) -> None:
        """Template when configured (works any time), else plain text (only inside the 24 h window; Meta reports a
        failure asynchronously through the status webhook, not on send)."""
        if template:
            await self.send_template(to, template, params)
        else:
            await self.send_text(to, text)


def flow_message(flow_id: str, token: str, cta: str, body: str, action: dict) -> dict:
    return {"type": "interactive", "interactive": {
        "type": "flow", "body": {"text": body},
        "action": {"name": "flow", "parameters": {
            "flow_message_version": "3", "flow_id": flow_id, "flow_token": token, "flow_cta": cta, **action}}}}
