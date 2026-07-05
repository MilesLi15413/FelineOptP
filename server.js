require('dotenv').config(); //loads the .env file to get the API key
const https = require('https'); //creates local server
const http = require('http'); //make secure requests to external api
const fs = require('fs'); //read files from computer
const path = require('path'); //build file paths
const ANTHROPIC_API_KEY = process.env.ANTHROPIC_API_KEY; 
const PORT = 3000;




const CACHE_FILE = path.join(__dirname, 'cache.json'); //just stores the full path of the cache.json into a shorter variable

function loadCache() {//reads cache.json, converts it from string -> JSON -> returns JSON object
    try {
        return JSON.parse(fs.readFileSync(CACHE_FILE, 'utf8'));
        //utf8 = read as text not binary, read the file of cache_file as a string, 
        //converts string into js object
    } catch {
        return {};
    }
}

function saveCache(cache) {
    //writeFileSync = writes data to a file on disk, arguments: 1) where to save it 2) what to save
    fs.writeFileSync(CACHE_FILE, JSON.stringify(cache, null, 2));
    //stringify converts objects into string with no filtering and indent with 2 spaces
    //
}
const cache = loadCache(); 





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


    if (req.method === 'GET' && req.url === '/style.css') {
    const file = fs.readFileSync(path.join(__dirname, 'style.css'));
    res.writeHead(200, { 'Content-Type': 'text/css' });
    res.end(file);
    return;
}
if (req.method === 'POST' && req.url === '/api/chat') {
    let body = '';
    req.on('data', chunk => { body += chunk; }); //adds data chunks to chunk
    req.on('end', () => {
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
        if(cache[cacheKey]){
            res.writeHead(200, {'Content-Type': 'application/json'});
            res.end(JSON.stringify({reply: cache[cacheKey]}));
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

    

    apiRes.on('end', () => {
        const json = JSON.parse(data);//data comes in as string we convert it to js object
        const reply = json.content[0].text;//get sthe actual text from claude response
        
        cache[cacheKey] = reply; 
         saveCache(cache);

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

server.listen(PORT, () => { //starts the server on port 
    console.log(`Server running at http://localhost:${PORT}`);
});