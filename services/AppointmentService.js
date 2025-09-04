let appointment = require('../models/Appointment')
let mongoose = require('mongoose')
let AppointmentFactory = require('../factories/AppointmentFactory')
let mailer = require('nodemailer')

const Appo = new mongoose.model('Appointment', appointment)

class AppointmentService {

    async Create(name, email, description, cpf, date, time){
        var newAppo = new Appo({ name, email, description, cpf, date, time, finished: false, notified: false })
        
        try {
            await newAppo.save()
            return true
        } catch (error) {
            console.log(error)
            return false
        }
    }

    async GetAll(showFinished){
        if (showFinished) {
            return await Appo.find()
        } else {
            var appos =  await Appo.find({'finished': false})
            var appointments = []

            appos.forEach( appointment => {
                if (appointment.date != undefined) { 
                    appointments.push( AppointmentFactory.Build(appointment) );
                }
            });

            return appointments
        }
    }

    async GetById(id){
        try {
            var event = await Appo.findOne({'_id':id})
            return event
        } catch(error){
            console.log(error)
        }
    }

    async Finish(id){
        try {
           await Appo.findOneAndUpdate({'_id':id}, {finished: true})
           return true
        } catch (error) {
            console.log(error)
            return false
        }
    }

    async Search(query){
        try {
            let appos = await Appo.find().or([{email: query},{cpf: query}])
            return appos
        } catch (error) {
            console.log(error)
            return []
        }
    }

    async SendNotification(){
        let appos = await this.GetAll(false)

        let transporter = mailer.createTransport({
            host: 'sandbox.smtp.mailtrap.io',
            port: 25,
            auth: {
                user: '190914aeb70864',
                pass: 'a56a75ceb5ffa1'
            }
        })

        appos.forEach(async app => {
            let date = app.start.getTime()
            let hour = 1000 * 60 * 60
            let gap = date-Date.now()
            if (gap <= hour) {
                if (!app.notified) { 
                    await Appo.findByIdAndUpdate(app.id,{notified:true})
                    transporter.sendMail({
                        from: 'Raphael Teixeira <raphael@teste.com.br>',
                        to: app.email,
                        subject: 'Notificação de agendamento',
                        text: 'Sua consulta vai acontecer em breve... Aguardamos por sua presença!'
                    }).then(() => {}).catch( err => {})
                }
            }
        })
        console.log(appos)
    }

}

module.exports = new AppointmentService;