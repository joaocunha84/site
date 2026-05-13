# Estágio de Build
FROM node:20-slim AS build

WORKDIR /app

# Copiar arquivos de dependências
COPY package*.json ./

# Instalar dependências
RUN npm install

# Copiar o restante do código
COPY . .

# Passar as variáveis de build (opcional, se quiser embutir no build)
# Para o Vite, variáveis VITE_ precisam estar presentes no momento do build
ARG VITE_SUPABASE_URL
ARG VITE_SUPABASE_ANON_KEY
ENV VITE_SUPABASE_URL=$VITE_SUPABASE_URL
ENV VITE_SUPABASE_ANON_KEY=$VITE_SUPABASE_ANON_KEY

# Gerar o build de produção
RUN npm run build

# Estágio de Servidor (Nginx)
FROM nginx:alpine

# Copiar os arquivos gerados para o diretório do Nginx
COPY --from=build /app/dist /usr/share/nginx/html

# Copiar configuração customizada do Nginx para suportar roteamento SPA
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
