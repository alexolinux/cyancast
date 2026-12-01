FROM python:3.13-alpine

WORKDIR /app
COPY server.py ./server.py
RUN adduser -D -u 10001 app && mkdir -p /data && chown app:app /data
USER app
ENV DATABASE_PATH=/data/bookmarks.db
EXPOSE 8080
CMD ["python", "server.py"]
