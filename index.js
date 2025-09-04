const express = require('express')
const app = express()
const bodyParser = require('body-parser')
const mongoose = require('mongoose')
const appointment = require('./services/AppointmentService')

app.use(express.static('public'))

app.use(bodyParser.urlencoded({extended: false}))
app.use(bodyParser.json())

app.set('view engine','ejs')

mongoose.connect('mongodb://localhost:27017/agendamento')

app.get('/', (req, res) => {
    res.render('index')
})

app.get('/cadastro', (req, res) => {
    res.render('create')
})

app.post('/create', async (req,res) => {
    let status = await appointment.Create(
            req.body.name,
            req.body.email,
            req.body.description,
            req.body.cpf,
            req.body.date,
            req.body.time
        )

    if (status) {
        res.redirect('/')
    } else { 
        res.send('Ocorreu uma falha!')
    }
})

app.get('/event/:id', async (req,res) => {
    let appoint = await appointment.GetById(req.params.id)
    res.render('event', {appo: appoint})
})

app.get('/getcalendar', async (req,res) => {
    let calendar = await appointment.GetAll(false)
    res.json(calendar)
})

app.post('/finish', async (req, res) => {
    let id = req.body.id
    let result = await appointment.Finish(id)
    res.redirect('/')
})

app.get('/list', async (req,res) => {
    let appos = await appointment.GetAll(true)
    res.render('list',{appo: appos})
})

app.get('/searchresult', async (req,res) => {
    let appos = await appointment.Search(req.query.search)
    res.render('list',{appo: appos})
})

let pollTime = 5000

setInterval( async () => {
    await appointment.SendNotification()
},pollTime)

app.listen(8080, () => {})