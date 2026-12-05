"""
Document upload and management endpoint tests.
"""
import pytest
import io


def test_upload_document(client, registered_lawyer, sample_case):
    file_content = b"This is a test legal document content for summarization testing."
    response = client.post(
        "/api/v1/documents/upload",
        data={"case_id": str(sample_case["id"])},
        files={"file": ("test_legal_doc.txt", io.BytesIO(file_content), "text/plain")},
        headers=registered_lawyer["headers"],
    )
    assert response.status_code == 201
    data = response.json()
    assert data["original_filename"] == "test_legal_doc.txt"
    assert data["file_type"] == "txt"
    assert data["case_id"] == sample_case["id"]


def test_upload_invalid_file_type(client, registered_lawyer, sample_case):
    file_content = b"not a real image"
    response = client.post(
        "/api/v1/documents/upload",
        data={"case_id": str(sample_case["id"])},
        files={"file": ("test.exe", io.BytesIO(file_content), "application/octet-stream")},
        headers=registered_lawyer["headers"],
    )
    assert response.status_code == 400
    assert "not allowed" in response.json()["detail"]


def test_list_documents(client, registered_lawyer):
    response = client.get("/api/v1/documents/", headers=registered_lawyer["headers"])
    assert response.status_code == 200
    assert isinstance(response.json(), list)


def test_list_documents_filter_by_case(client, registered_lawyer, sample_case):
    response = client.get(
        f"/api/v1/documents/?case_id={sample_case['id']}",
        headers=registered_lawyer["headers"],
    )
    assert response.status_code == 200
    for doc in response.json():
        assert doc["case_id"] == sample_case["id"]


def test_get_document_by_id(client, registered_lawyer, sample_case):
    # Upload a doc first
    file_content = b"Another test document."
    upload_resp = client.post(
        "/api/v1/documents/upload",
        data={"case_id": str(sample_case["id"])},
        files={"file": ("getbyid_doc.txt", io.BytesIO(file_content), "text/plain")},
        headers=registered_lawyer["headers"],
    )
    doc_id = upload_resp.json()["id"]

    response = client.get(f"/api/v1/documents/{doc_id}", headers=registered_lawyer["headers"])
    assert response.status_code == 200
    assert response.json()["original_filename"] == "getbyid_doc.txt"


def test_get_document_not_found(client, registered_lawyer):
    response = client.get("/api/v1/documents/99999", headers=registered_lawyer["headers"])
    assert response.status_code == 404


def test_delete_document(client, registered_lawyer, sample_case):
    # Upload
    file_content = b"Document to delete."
    upload_resp = client.post(
        "/api/v1/documents/upload",
        data={"case_id": str(sample_case["id"])},
        files={"file": ("delete_me.txt", io.BytesIO(file_content), "text/plain")},
        headers=registered_lawyer["headers"],
    )
    doc_id = upload_resp.json()["id"]

    # Delete
    response = client.delete(f"/api/v1/documents/{doc_id}", headers=registered_lawyer["headers"])
    assert response.status_code == 204

    # Verify
    get_resp = client.get(f"/api/v1/documents/{doc_id}", headers=registered_lawyer["headers"])
    assert get_resp.status_code == 404
