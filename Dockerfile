FROM node:22-alpine
WORKDIR /app
COPY _serve.cjs ./
COPY eva-stock.html ./
COPY assets ./assets
ENV PORT=7860 HOST=0.0.0.0
EXPOSE 7860
CMD ["node", "_serve.cjs"]