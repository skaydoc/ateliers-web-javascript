import fs from 'fs';
import path from 'path';
import ResponseBuilder from './ResponseBuilder.js';

export default class StaticFileResponseBuilder extends ResponseBuilder {
  buildHeader() {}

  buildBody() {
    const filePath = path.join(process.cwd(), this.req.url);

    try {
      fs.accessSync(filePath);
      const data = fs.readFileSync(filePath);

      this.res.statusCode = 200;
      this.res.setHeader('Content-Type', 'text/plain');
      this.res.write(data);
    } catch (err) {
      this.res.statusCode = 404;
    }
  }

  buildFooter() {}
}
