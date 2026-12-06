export default class ResponseBuilder {
  constructor(req, res) {
    this.req = req;
    this.res = res;
  }

  build() {
    this.buildHeader();
    this.buildBody();
    this.buildFooter();
    this.res.end();
  }

  buildHeader() {}
  buildBody() {}
  buildFooter() {}
}
