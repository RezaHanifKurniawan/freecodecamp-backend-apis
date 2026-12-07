require('dotenv').config();
const express = require('express');
const cors = require('cors');
const dns = require('dns');
const app = express();

const port = process.env.PORT || 3000;

app.use(cors());
app.use(express.urlencoded({ extended: false }));
app.use(express.json());
app.use('/public', express.static(`${process.cwd()}/public`));

app.get('/', function (req, res) {
  res.sendFile(process.cwd() + '/views/index.html');
});

const urlDatabase = [];

app.post('/api/shorturl', function (req, res) {
  const inputUrl = req.body.url;

  let parsedUrl;
  try {
    parsedUrl = new URL(inputUrl);
  } catch (err) {
    return res.json({ error: 'invalid url' });
  }

  if (parsedUrl.protocol !== 'http:' && parsedUrl.protocol !== 'https:') {
    return res.json({ error: 'invalid url' });
  }

  dns.lookup(parsedUrl.hostname, (err) => {
    if (err) {
      return res.json({ error: 'invalid url' });
    }

    const existing = urlDatabase.find((item) => item.original_url === inputUrl);
    if (existing) {
      return res.json(existing);
    }

    const entry = {
      original_url: inputUrl,
      short_url: urlDatabase.length + 1
    };
    urlDatabase.push(entry);

    return res.json(entry);
  });
});

app.get('/api/shorturl/:short_url', function (req, res) {
  const shortId = Number(req.params.short_url);
  const found = urlDatabase.find((item) => item.short_url === shortId);

  if (!found) {
    return res.json({ error: 'No short URL found for the given input' });
  }

  return res.redirect(found.original_url);
});

app.listen(port, function () {
  console.log(`Listening on port ${port}`);
});
