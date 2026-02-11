FROM node:20-alpine

WORKDIR /app

COPY package.json .

RUN npm install

COPY db.json .

EXPOSE 3000

CMD ["npx", "json-server", "db.json", "--host", "0.0.0.0"]