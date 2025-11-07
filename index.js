const express = require('express')
const cors = require('cors')
const { MongoClient, ServerApiVersion, ObjectId } = require("mongodb");

const app = express()
const port = process.env.port || 3000

// middleware

app.use(cors())
app.use(express.json())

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

    app.get('/products', async(req, res) =>{
        const cursor = productCollections.find()
        const result = await cursor.toArray()
        res.send(result)
    })

    app.get('/products/:id', async(req, res) =>{
        const id = req.params.id
        const query = {_id: new ObjectId(id)}
        const result = await productCollections.findOne(query)
        res.send(result)
    })

    app.post ('/products', async (req, res)=>{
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