FROM node:22-slim
WORKDIR /app
ENV NODE_ENV=production
COPY package.json ./
COPY server.js ./
COPY api ./api
COPY public ./public
USER node
EXPOSE 8080
CMD ["node", "server.js"]
