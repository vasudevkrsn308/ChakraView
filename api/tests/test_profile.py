"""/me/profile: display name, validated, private to its owner."""

import httpx
import pytest

from tests.conftest import make_client


async def _register(c: httpx.AsyncClient, email: str) -> None:
    r = await c.post("/api/v1/auth/register", json={"email": email, "password": "blue-river-mango-42"})
    assert r.status_code == 201


@pytest.mark.db
async def test_set_and_clear_display_name(client: httpx.AsyncClient) -> None:
    await _register(client, "name@example.com")
    assert (await client.get("/api/v1/me/profile")).json()["data"]["display_name"] is None
    r = await client.patch("/api/v1/me/profile", json={"display_name": "  Asha  "})
    assert r.status_code == 200 and r.json()["data"]["display_name"] == "Asha"
    async with make_client() as other:
        await _register(other, "other@example.com")
        assert (await other.get("/api/v1/me/profile")).json()["data"]["display_name"] is None
    r = await client.patch("/api/v1/me/profile", json={"display_name": ""})
    assert r.json()["data"]["display_name"] is None


@pytest.mark.db
async def test_rejects_bad_names(client: httpx.AsyncClient) -> None:
    await _register(client, "bad@example.com")
    for bad in ["x" * 61, "<b>hi</b>", 42]:
        assert (await client.patch("/api/v1/me/profile", json={"display_name": bad})).status_code == 422


async def test_requires_sign_in() -> None:
    async with make_client() as anon:
        assert (await anon.get("/api/v1/me/profile")).status_code == 401


@pytest.mark.db
async def test_avatar_is_one_of_the_built_in_set(client: httpx.AsyncClient) -> None:
    await _register(client, "avatar@example.com")
    r = await client.patch("/api/v1/me/profile", json={"avatar": "bot-3"})
    assert r.status_code == 200 and r.json()["data"]["avatar"] == "bot-3"
    # Changing only the name keeps the avatar.
    r = await client.patch("/api/v1/me/profile", json={"display_name": "Ravi"})
    assert r.json()["data"] == {"display_name": "Ravi", "avatar": "bot-3"}
    for bad in ["bot-99", "https://example.com/me.png", "../x"]:
        assert (await client.patch("/api/v1/me/profile", json={"avatar": bad})).status_code == 422
