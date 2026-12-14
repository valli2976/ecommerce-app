FROM node:20-slim
RUN apt-get update -y && apt-get install -y openssl && rm -rf /var/lib/apt/lists/*
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npx prisma generate && npm run build
EXPOSE 4000
# Schema push + seed are idempotent (upserts). Good for demos.
CMD ["sh", "-c", "npx prisma db push && npm run db:seed && npm start"]
