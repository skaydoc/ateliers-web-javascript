import FirstPageBuilder from '../response/FirstPageBuilder.js';
import SecondPageBuilder from '../response/SecondPageBuilder.js';
import JsonResponseBuilder from '../response/JsonResponseBuilder.js';
import RandomJsonResponseBuilder from '../response/RandomJsonResponseBuilder.js';
import StaticFileResponseBuilder from '../response/StaticFileResponseBuilder.js';
import NotFoundBuilder from '../response/NotFoundBuilder.js';

export default class RequestRouter {
  route(req, res) {
    const path = req.url.split('?')[0];

    if (path === '/first') return new FirstPageBuilder(req, res);
    if (path === '/second') return new SecondPageBuilder(req, res);
    if (path === '/json') return new JsonResponseBuilder(req, res);
    if (path === '/random') return new RandomJsonResponseBuilder(req, res);

    if (path.startsWith('/public/')) {
      return new StaticFileResponseBuilder(req, res);
    }

    return new NotFoundBuilder(req, res);
  }
}
