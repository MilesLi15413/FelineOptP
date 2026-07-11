require('dotenv').config(); //loads the .env file to get the API key
const https = require('https'); //creates local server
const http = require('http'); //make secure requests to external api
const fs = require('fs'); //read files from computer
const path = require('path'); //build file paths
const ANTHROPIC_API_KEY = process.env.ANTHROPIC_API_KEY; 
const PORT = 3000;




const redis = require('redis');
//imports redis packages and gives you access to its functions

const RedisClient = redis.createClient();
//creates a redis client this is an object you use to talk to redis

const server = http.createServer((req, res) => { //creates the server, everytime someone visits, this function runs
//rep = incomgin request (browser is asking for), res = the response serve sends back


    
    if (req.method === 'GET' && req.url === '/') { //checks if the browser is doing a GET request

        const file = fs.readFileSync(path.join(__dirname, 'index.html'));//reads the index.html
        res.writeHead(200, { 'Content-Type': 'text/html' }); //sends status code 200 and tells browser what type of content is coming
        res.end(file);
        return;
    }
    if (req.method === 'GET' && req.url === '/cattyping.json') {
    const file = fs.readFileSync(path.join(__dirname, 'cattyping.json'));
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(file);
    return;
}
if (req.method === 'GET' && req.url === '/catrocket.json') {
    const file = fs.readFileSync(path.join(__dirname, 'catrocket.json'));
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(file);
    return;
}


    if (req.method === 'GET' && req.url === '/style.css') {
    const file = fs.readFileSync(path.join(__dirname, 'style.css'));
    res.writeHead(200, { 'Content-Type': 'text/css' });
    res.end(file);
    return;
}
if(req.method === 'GET' && req.url === '/chat.js'){

    const file = fs.readFileSync(path.join(__dirname, 'chat.js'));
    res.writeHead(200, {'Content-Type': 'application/javascript'});
    res.end(file);
    return; 
}
if(req.method === 'GET' && req.url === '/barcode.js'){

    const file = fs.readFileSync(path.join(__dirname, 'barcode.js'));
    res.writeHead(200, {'Content-Type': 'application/javascript'});
    res.end(file);
    return; 
}

if(req.method === 'GET' && req.url === '/artist.js'){

    const file = fs.readFileSync(path.join(__dirname, 'artist.js'));
    res.writeHead(200, {'Content-Type': 'application/javascript'});
    res.end(file);
    return; 
}

if(req.method === 'GET' && req.url === '/recalls.js'){

    const file = fs.readFileSync(path.join(__dirname, 'recalls.js'));
    res.writeHead(200, {'Content-Type': 'application/javascript'});
    res.end(file);
    return; 
}

if (req.method === 'GET' && req.url.startsWith('/api/recalls')) {
    const CAT_RE    = /\b(cat|cats|feline|kitten|kittens)\b/i;
    const ANIMAL_RE = /\b(animal|veterinary|canine|feline|cat|cats|dog|dogs|kitten|puppy|puppies|pet food|equine|livestock)\b/i;
    //two regex patterns used to detect if the recall product is animal/cat related

   const parseCvmPage = (data) => {
    const items = [];
    try {
        const arr = JSON.parse(data);
        const insert = arr.find(a => a.command === 'insert');
        const html = insert?.data || '';
        const trs = html.match(/<tr[^>]*>([\s\S]*?)<\/tr>/g) || [];
        for (const tr of trs.slice(1)) {
            const tds = tr.match(/<td[^>]*>([\s\S]*?)<\/td>/g) || [];
            if (tds.length < 4) continue;
            const dateM   = tds[0].match(/datetime="([^"]+)"/);
            const date    = dateM ? dateM[1].slice(0, 10) : '';
            const linkM   = tds[1].match(/href="([^"]+)"/);
            const fdaPath = linkM ? linkM[1] : '';
            const brand   = tds[1].replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
            const title   = tds[2].replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
            const reason  = tds[3].replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
            const company = tds[4] ? tds[4].replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim() : brand;
            const catSpecific = CAT_RE.test(`${brand} ${title} ${reason} ${company}`);
            items.push({ brand, title, reason, company, reasonType: reason,
                classification: '', date, fdaPath, terms: 'Animal & Veterinary', catSpecific });
        }
    } catch {}
    return items;
};

    (async () => {
        const allRecalls = [];
        const seen = new Set();

        const addRecalls = (items) => {//checks before adding a recall if it has alrdy been seen.
            for (const r of items) {
                const titleKey = (r.title + '|' + r.date).toLowerCase().replace(/\s+/g, '');
                if (seen.has(titleKey)) continue;
                seen.add(titleKey);
                allRecalls.push(r);
            }
        };

        await new Promise((resolve) => {//makes a HTTPS POST to request from FDA
            const body = [
                'view_name=recall_solr_index',
                'view_display_id=cvm_recall_datatable_block_1',
                'view_path=/animal-veterinary/safety-health/recalls-withdrawals',
                'view_base_path=animal-veterinary/safety-health/recalls-withdrawals',
                'view_dom_id=felineopt',
                'pager_element=0',
                'draw=1',
                'start=0',
                'length=20',
            ].join('&');

            const opts = {
                hostname: 'www.fda.gov',
                path: '/views/ajax',
                method: 'POST',
                headers: {
                    'User-Agent': 'FelineOpt/1.0',
                    'Accept': 'application/json',
                    'Content-Type': 'application/x-www-form-urlencoded',
                    'Content-Length': Buffer.byteLength(body),
                },
            };

            const r = https.request(opts, (apiRes) => {
                let data = '';
                apiRes.on('data', c => { data += c; });
                apiRes.on('end', () => {
                    addRecalls(parseCvmPage(data));
                    resolve();
                });
            });
            r.on('error', () => resolve([]));
            r.setTimeout(12000, () => { r.destroy(); resolve([]); });
            r.write(body);
            r.end();
        });

        allRecalls.sort((a, b) => (b.date || '').localeCompare(a.date || ''));

        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ recalls: allRecalls }));
    })();

    return;
}
if (req.method === 'GET' && req.url.startsWith('/api/recall-image')) {
    const qs = new URL(`http://x${req.url}`).searchParams;
    const fdaPath = qs.get('path') || '';
    if (!fdaPath.startsWith('/safety/')) {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ images: [] }));
        return;
    }
    const imgReq = https.request({
        hostname: 'www.fda.gov',
        path: fdaPath,
        method: 'GET',
        headers: {
            'User-Agent': 'Mozilla/5.0',
            'Accept': 'text/html',
        },
    }, (imgRes) => { //imgRes is the paramter for the FDA server response 
        let html = '';
        imgRes.on('data', chunk => { html += chunk; });
        imgRes.on('end', () => {
            const images = [];
            const re = /<img[^>]+src="([^"]+)"[^>]*>/gi; //variable to use to scan the HTML string and finds every <img> tag
            let m;
            while ((m = re.exec(html)) !== null) { //loops thru every <img> and filters it down to just recall photos 
                const src = m[1];
                if (/\/(files|media)\//i.test(src) && !/icon|logo|seal|banner|sprite/i.test(src)) { //filters down to just the img
                    const full = src.startsWith('http') ? src : `https://www.fda.gov${src}`; //temp var that contains the usable image url
                    if (!images.includes(full)) images.push(full); //images is array that contains all the images
                }
            }
            res.writeHead(200, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ images: images.slice(0, 4) }));//returns a new array to grab the first 4 item
        });
    });
    imgReq.on('error', () => { //imgReq = the request server.js send to fda. this block only runs if the request had an error
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ images: [] }));
    });
    imgReq.end();
    return;
}

if (req.method === 'POST' && req.url === '/api/chat') {
    let body = '';
    req.on('data', chunk => { body += chunk; }); //adds data chunks to chunk
    req.on('end', async() => {
        const UserResponse = JSON.parse(body);

        //cache response
        const cacheKey = UserResponse.message.toLowerCase().trim();
        //UserResponse is the user message in js object form (envelope)
        //message is just text inside of the object (letter inside)
  
        // cache looks like this in memory {
    //"what is red 40"(key): (value) "WHAT IT IS: Red 40 is...",
    //"is taurine safe": "WHAT IT IS: Taurine is..."
     //       } looking up a key in an object 
     // cache[what is red40] (key)= WHAT IT IS: Red 40 is.. (value)

        const cached = await RedisClient.get(cacheKey); //if a value is found for a key, caches will contain the stored string, if not then cached = null
    if(cached){
        res.writeHead(200, {'Content-Type': 'application/json'});
        res.end(JSON.stringify({reply: cached}));
        return;
}

        const LLMresponse = JSON.stringify({ //this is the data sending to anthropic, we build JS objects -> strings 
            model: 'claude-sonnet-4-6',
            max_tokens: 1024, //limits how long the response can be 
            system: `You are the world's leading expert in feline nutrition, health, and diet. You have deep knowledge of:
- Cat physiology and metabolism
- Commercial pet food ingredients, additives, preservatives, and dyes
- The harm and benefit of every ingredient found in cat food
- How the pet food industry formulates products
- AAFCO nutritional standards
- FDA pet food recalls and their causes
- Raw, wet, dry, and freeze-dried diets
- Common feline health conditions linked to diet

When answering:
- Be direct and specific
- Always state clearly if an ingredient is harmful, safe, or controversial
- Do not sugarcoat harmful industry practices
- Suggest consulting a vet for medical decisions
-Always respond in EXACTLY this format, no exceptions:

WHAT IT IS:
[Explain in simple everyday language what this ingredient or product is. No scientific jargon. Write like you are explaining to a regular person.]

HARMS:
[Be realistic and put it in context. If something contains a harmful ingredient, explain how harmful it actually is at the levels found in packaged cat food vs. what would be dangerous. Don't exaggerate but don't downplay either.]

BENEFITS:
[Any real benefits this ingredient or product has for cats. If there are none, say so honestly.]

Keep each section concise and easy to read.

End every response with:

SOURCES:
1. [Title of source as a clickable markdown link](URL) - one line explanation
2. [Title of source as a clickable markdown link](URL) - one line explanation

Only use real, well known sources like PubMed, FDA, AAFCO, veterinary journals, or university research. Do not make up sources.`,

            messages: [{ role: 'user', content: UserResponse.message }]
            //the conversation that is sent to LLM, it has the role + the actual text
        });

        const options = { //configures the HTTP request to anthropic
            hostname: 'api.anthropic.com', //server destination 
            path: '/v1/messages', //the endpoint on anthropic server 
            method: 'POST', 
            headers: {
                'Content-Type': 'application/json',
                'Content-Length': Buffer.byteLength(LLMresponse), //tells anthropic exactly how many bytes are coming
                'x-api-key':ANTHROPIC_API_KEY, //authorisation using your api key
                'anthropic-version': '2023-06-01'
            }
        };


const apiReq = https.request(options, (apiRes) => { //apiRes is the resposne object from claude, we still need to unwrap the content inside
    let data = '';
    apiRes.on('data', chunk => { data += chunk; }); //collect anthropics response into 'data'

    

    apiRes.on('end', async() => {
        const json = JSON.parse(data);//data comes in as string we convert it to js object
        const reply = json.content[0].text;//get sthe actual text from claude response
        
        await RedisClient.set(cacheKey, reply);
        // .set = store a value with 2 arguments: 1)the key 2) the value


        res.writeHead(200, { 'Content-Type': 'application/json' }); 
        res.end(JSON.stringify({ reply: reply }));//send claude reply back to the frontend
    });
});

apiReq.write(LLMresponse); //what sends payload to anthropic 
apiReq.end();


    });
    return;
}
});

(async () => {
    await RedisClient.connect();//opens the connection to Redis
    console.log('Redis connected');
    
    server.listen(PORT, () => {
        console.log(`Server running at http://localhost:${PORT}`);
    });
})();