from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse

from app.file_reader import list_module_files, read_markdown_file, get_file_path

app = FastAPI(title="BIG&MORE", version="0.1.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/api/health")
def health():
    return {"status": "ok", "message": "FastAPI 后端运行正常"}


@app.get("/api/files/{module}")
def list_files(module: str):
    return {"files": list_module_files(module)}


@app.get("/api/files/{module}/view/{filename}")
def view_markdown(module: str, filename: str):
    result = read_markdown_file(module, filename)
    if result is None:
        raise HTTPException(status_code=404, detail="文件不存在或不是 Markdown")
    return result


@app.get("/api/files/{module}/raw/{filename}")
def serve_file(module: str, filename: str):
    path = get_file_path(module, filename)
    if path is None:
        raise HTTPException(status_code=404, detail="文件不存在")

    ext = path.suffix.lower()
    if ext == ".pdf":
        return FileResponse(
            path=str(path),
            media_type="application/pdf",
            headers={"Content-Disposition": "inline"},
        )

    return FileResponse(path=str(path), filename=filename)
