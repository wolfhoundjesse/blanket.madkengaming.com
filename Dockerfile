FROM oven/bun:1.3.6
WORKDIR /app
COPY package.json bun.lock ./
RUN bun install --frozen-lockfile
COPY . .
RUN ln -s /data/db.sqlite /app/db.sqlite
ENV NODE_ENV=production
USER bun
EXPOSE 3000
CMD ["bun", "src/api/index.ts"]
