FROM node:20-alpine AS builder

WORKDIR /build

COPY package.json ./
RUN npm install

COPY build.js ./
COPY templates/ ./templates/

RUN npm run build


FROM nginx:alpine


COPY --from=builder /build/dist /usr/share/nginx/html


COPY css /usr/share/nginx/html/css
COPY js /usr/share/nginx/html/js
COPY img /usr/share/nginx/html/img


COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
