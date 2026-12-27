"""Run against a disposable local server. Creates two random test accounts."""
import json
from uuid import uuid4
from urllib.error import HTTPError
from urllib.request import Request, urlopen


def call(path, method="GET", data=None, token=None, status=200):
    headers = {"Content-Type": "application/json"}
    if token:
        headers["Authorization"] = "Bearer " + token
    payload = json.dumps(data).encode() if data is not None else None
    request = Request("http://127.0.0.1:8080/api/" + path, payload, headers, method=method)
    try:
        response = urlopen(request, timeout=10)
    except HTTPError as error:
        response = error
    assert response.code == status, (path, response.code, status)
    return json.loads(response.read() or b"null") if status == 200 else None


def account():
    user = {"email": f"{uuid4()}@example.com", "password": str(uuid4())}
    call("register", "POST", user)
    call("register", "POST", user, status=409)
    call("login", "POST", dict(user, password="wrong-password"), status=401)
    return call("login", "POST", user)["token"]


first, second = account(), account()
call("history", status=401)
item = {"title": "Technical quiz", "details": [], "date": 1}
call("history", "POST", item, first)
assert call("history", token=second) == []
assert call("history", token=first) == [item]
call("history", "DELETE", token=first)
assert call("history", token=first) == []
print("Account and history checks passed.")
