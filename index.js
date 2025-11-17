const express = require('express')
const cors = require('cors')
const { MongoClient, ServerApiVersion, ObjectId } = require("mongodb");

const app = express()
const port = process.env.port || 3000

const admin = require("firebase-admin");

const serviceAccount = require("./smart-deals-81ac5-firebase-admins.json");

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount),
});


// middleware

app.use(cors())
app.use(express.json())
const veryFirebaseToken = async (req, res, next) =>{
    const authorization = req.headers.authorization
    if(!authorization){
        return res.status (401).send({error: true, message: 'unauthorize access'})
    }
    const token = authorization.split(' ')[1]

    try{
        const decoded = await admin.auth().verifyIdToken(token)
        console.log('decoded token', decoded)
        req.token = decoded;
        next()
    }
    catch{
        return res.status(401).send({error: true, message: 'unauthorize access'})
    }
}

const uri =
  "mongodb+srv://smart-data:mR2hWWjIpSg5x8JB@sylhet.mwsq7wh.mongodb.net/?appName=smart-data";

const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  },
});


// smart-data
// mR2hWWjIpSg5x8JB

async function run() {
  try {
    // Connect the client to the server	(optional starting in v4.7)
    await client.connect();

    const db = client.db('smart_db')
    const productCollections = db.collection('products')
    const bidsCollection = db.collection('bids')
    const usersCollection = db.collection('users')

    
    // users related api
    app.post('/users', async(req, res) =>{
        const newUser = req.body
        const email = req.body.email
        const query = {email: email}
        const existingUser = await usersCollection.findOne(query)
        if(existingUser){
            return res.send({message: 'user already exists'})
        }
        else{
            const result = await usersCollection.insertOne(newUser);
            res.send(result);
        }
    })

    // products related api
    app.get('/products', async(req, res) =>{
        // const projectField = {
        //     title: 1,
        //     price_min: 1,
        //     price_max: 1,
            
        // }
        // const cursor = productCollections.find().sort({price_min: -1}).skip(2).limit(3).project(projectField)

        console.log(req.query)
        const email = req.query.email
        const query = {}
        if(email){
            query.email = email
        }

        const cursor = productCollections.find(query);
        const result = await cursor.toArray()
        res.send(result)
    })

    app.get('/latest-products', async(req, res) =>{
        const cursor = productCollections.find().sort({ created_at: -1}).limit(6);
        const result = await cursor.toArray()
        res.send(result)
    })
    app.get('/products/:id', async(req, res) =>{
        const id = req.params.id
        const query = {_id: new ObjectId(id)}
        const result = await productCollections.findOne(query)
        res.send(result)
    })

    

    app.post ('/products', veryFirebaseToken,async (req, res)=>{
        console.log('header in the post', req.headers)
        const newProduct = req.body
        const result = await productCollections.insertOne(newProduct)
        res.send(result)
    })

    app.patch('/products/:id', async(req, res) =>{
        const id = req.params.id
        const updatedProduct = req.body
        const query = {_id: new ObjectId(id)}
        const update = {
            $set: updatedProduct   
        }
        const result = await productCollections.updateOne(query, update)
        res.send (result)
    })
    app.delete('/products/:id', async (req, res)=>{
        const id = req.params.id
        const query = {_id: new ObjectId(id)}
        const result = await productCollections.deleteOne(query)
        res.send(result)
    })

    // bids related api
    app.get('/bids', veryFirebaseToken, async(req, res) =>{
        const email = req.query.email
        const query = {}
        if(email){
            query.buyer_email = email
            if(email !== req.token.email){
                return res.status(403).send({error: 1, message: 'forbidden access'})
            }
        }
        const cursor = bidsCollection.find(query)
        const result = await cursor.toArray()
        res.send(result)
    })

    
    app.get('/products/bids/:productId', async (req, res) => {
      const productId = req.params.productId;
      const query = { product: productId };
      const cursor = bidsCollection.find(query).sort({ bid_price: -1 });
      const result = await cursor.toArray();
      res.send(result);
    });

    
    app.post('/bids', async(req, res) =>{
        const bid = req.body
        const result = await bidsCollection.insertOne(bid)
        res.send(result)
    })

    app.delete('/bids/:id', async(req, res) =>{
        const id = req.params.id
        const query = {_id: new ObjectId(id)}
        const result = await bidsCollection.deleteOne(query)
        res.send(result)
    })
    // Send a ping to confirm a successful connection
    await client.db("admin").command({ ping: 1 });
    console.log(
      "Pinged your deployment. You successfully connected to MongoDB!"
    );
  } finally {
    // Ensures that the client will close when you finish/error
    
  }
}
run().catch(console.dir);

app.get('/', (req, res) => {
    res.send('smart server is running')
})

app.listen(port, () =>{
    console.log(`smart server is runnin on port ${port}`)
})