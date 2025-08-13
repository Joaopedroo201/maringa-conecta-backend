FROM node:20-alpine

WORKDIR /app

# Copia os arquivos de dependência
COPY package*.json tsconfig*.json ./

# Instala dependências (inclusive de dev)
RUN npm install

# Copia o restante do projeto
COPY . .

# Instala nodemon globalmente (opcional, pode usar local)
RUN npm install -g nodemon

# Comando de desenvolvimento com nodemon
CMD ["npm", "run", "start:dev"]
