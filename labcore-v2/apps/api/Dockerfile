# LabCore API image (build context: repository folder labcore-v2/)
FROM node:22-alpine
WORKDIR /app
COPY package.json package-lock.json tsconfig.base.json ./
COPY packages/shared/package.json packages/shared/
COPY apps/api/package.json apps/api/
COPY apps/web/package.json apps/web/
RUN npm ci -w @labcore/api -w @labcore/shared --omit=dev --ignore-scripts
COPY packages/shared packages/shared
COPY apps/api apps/api
ENV NODE_ENV=production PORT=3000
EXPOSE 3000
# Apply migrations, seed demo data only if the database is empty, then start the server.
CMD ["sh", "-c", "npm run migrate -w @labcore/api && npm run seed -w @labcore/api && npm run start -w @labcore/api"]
