import { URL } from 'url';
import ResponseBuilder from './ResponseBuilder.js';

export default class JsonResponseBuilder extends ResponseBuilder {
  buildHeader() {
    this.res.statusCode = 200;
    this.res.setHeader('Content-Type', 'application/json');
  }

  buildBody() {
    const url = new URL(this.req.url, `http://${this.req.headers.host}`);
    const params = Object.fromEntries(url.searchParams.entries());
    params.date = new Date().toISOString();
    this.res.write(JSON.stringify(params));
  }
}
