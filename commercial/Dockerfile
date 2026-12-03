# VERK commercial API. Build context = this directory (Railway root directory: /commercial).
FROM python:3.12-slim
ENV PYTHONDONTWRITEBYTECODE=1 PYTHONUNBUFFERED=1
WORKDIR /srv
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY app ./app
RUN useradd --system --no-create-home verk
USER verk
# Railway injects PORT; Settings reads it.
CMD ["python", "-m", "app.main"]
