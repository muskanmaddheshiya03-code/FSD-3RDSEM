// Assignment 4: Railway Ticket Booking GraphQL API
// Multi-relational schema with nested queries, enums, and seat availability validation

const express = require('express');
const { graphqlHTTP } = require('express-graphql');
const {
  GraphQLSchema,
  GraphQLObjectType,
  GraphQLInputObjectType,
  GraphQLEnumType,
  GraphQLString,
  GraphQLInt,
  GraphQLID,
  GraphQLList,
  GraphQLNonNull,
} = require('graphql');

const PORT = process.env.PORT || 4001;

// In-memory relational data store
const trains = [
  { id: 'T1', trainNumber: '12951', name: 'Rajdhani Express', source: 'Mumbai', destination: 'Delhi', availableSeats: 5 },
  { id: 'T2', trainNumber: '12002', name: 'Shatabdi Express', source: 'Delhi', destination: 'Bhopal', availableSeats: 3 },
  { id: 'T3', trainNumber: '12627', name: 'Karnataka Express', source: 'Bangalore', destination: 'Delhi', availableSeats: 0 },
  { id: 'T4', trainNumber: '22436', name: 'Vande Bharat Express', source: 'Delhi', destination: 'Varanasi', availableSeats: 8 },
];

const passengers = [
  { id: 'P1', name: 'Muskan Maddheshiya', age: 20 },
  { id: 'P2', name: 'Aarav Sharma', age: 22 },
];

const bookings = [
  { pnr: 'PNR1001', trainId: 'T1', passengerId: 'P1', seatClass: 'AC_3', status: 'CONFIRMED' },
];

let passengerSeq = 3;
let pnrSeq = 1002;

// Enum: SeatClass
const SeatClassEnum = new GraphQLEnumType({
  name: 'SeatClass',
  values: {
    SLEEPER: { value: 'SLEEPER' },
    AC_3: { value: 'AC_3' },
    AC_2: { value: 'AC_2' },
  },
});

// Forward declaration for circular nesting
const TrainType = new GraphQLObjectType({
  name: 'Train',
  fields: () => ({
    id: { type: new GraphQLNonNull(GraphQLID) },
    trainNumber: { type: new GraphQLNonNull(GraphQLString) },
    name: { type: new GraphQLNonNull(GraphQLString) },
    source: { type: new GraphQLNonNull(GraphQLString) },
    destination: { type: new GraphQLNonNull(GraphQLString) },
    availableSeats: { type: new GraphQLNonNull(GraphQLInt) },
  }),
});

const BookingType = new GraphQLObjectType({
  name: 'Booking',
  fields: () => ({
    pnr: { type: new GraphQLNonNull(GraphQLString) },
    seatClass: { type: new GraphQLNonNull(SeatClassEnum) },
    status: { type: new GraphQLNonNull(GraphQLString) },
    train: {
      type: TrainType,
      resolve: (booking) => trains.find((t) => t.id === booking.trainId),
    },
    passenger: {
      type: PassengerType,
      resolve: (booking) => passengers.find((p) => p.id === booking.passengerId),
    },
  }),
});

const PassengerType = new GraphQLObjectType({
  name: 'Passenger',
  fields: () => ({
    id: { type: new GraphQLNonNull(GraphQLID) },
    name: { type: new GraphQLNonNull(GraphQLString) },
    age: { type: new GraphQLNonNull(GraphQLInt) },
    bookings: {
      type: new GraphQLList(BookingType),
      resolve: (passenger) => bookings.filter((b) => b.passengerId === passenger.id),
    },
  }),
});

const BookingInputType = new GraphQLInputObjectType({
  name: 'BookingInput',
  fields: {
    trainId: { type: new GraphQLNonNull(GraphQLID) },
    passengerName: { type: new GraphQLNonNull(GraphQLString) },
    passengerAge: { type: new GraphQLNonNull(GraphQLInt) },
    seatClass: { type: new GraphQLNonNull(SeatClassEnum) },
  },
});

const RootQuery = new GraphQLObjectType({
  name: 'Query',
  fields: {
    searchTrains: {
      type: new GraphQLList(TrainType),
      args: {
        source: { type: new GraphQLNonNull(GraphQLString) },
        destination: { type: new GraphQLNonNull(GraphQLString) },
      },
      resolve: (_, { source, destination }) =>
        trains.filter(
          (t) =>
            t.source.toLowerCase() === source.trim().toLowerCase() &&
            t.destination.toLowerCase() === destination.trim().toLowerCase()
        ),
    },
    allTrains: {
      type: new GraphQLList(TrainType),
      resolve: () => trains,
    },
    bookingByPNR: {
      type: BookingType,
      args: { pnr: { type: new GraphQLNonNull(GraphQLString) } },
      resolve: (_, { pnr }) => {
        const found = bookings.find((b) => b.pnr === pnr.trim().toUpperCase());
        if (!found) {
          throw new Error(`Booking with PNR "${pnr}" not found.`);
        }
        return found;
      },
    },
  },
});

const RootMutation = new GraphQLObjectType({
  name: 'Mutation',
  fields: {
    bookTicket: {
      type: BookingType,
      args: { input: { type: new GraphQLNonNull(BookingInputType) } },
      resolve: (_, { input }) => {
        const train = trains.find((t) => t.id === input.trainId);
        if (!train) {
          throw new Error(`Train with ID "${input.trainId}" not found.`);
        }
        if (train.availableSeats <= 0) {
          throw new Error(`No seats available on ${train.name} (${train.trainNumber}).`);
        }

        // Reuse existing passenger by name & age or create a new one
        let passenger = passengers.find(
          (p) =>
            p.name.toLowerCase() === input.passengerName.trim().toLowerCase() &&
            p.age === input.passengerAge
        );
        if (!passenger) {
          passenger = {
            id: `P${passengerSeq++}`,
            name: input.passengerName.trim(),
            age: input.passengerAge,
          };
          passengers.push(passenger);
        }

        // Deduct seat and create booking
        train.availableSeats -= 1;
        const booking = {
          pnr: `PNR${pnrSeq++}`,
          trainId: train.id,
          passengerId: passenger.id,
          seatClass: input.seatClass,
          status: 'CONFIRMED',
        };
        bookings.push(booking);
        return booking;
      },
    },
    cancelTicket: {
      type: BookingType,
      args: { pnr: { type: new GraphQLNonNull(GraphQLString) } },
      resolve: (_, { pnr }) => {
        const booking = bookings.find((b) => b.pnr === pnr.trim().toUpperCase());
        if (!booking) {
          throw new Error(`Booking with PNR "${pnr}" not found.`);
        }
        if (booking.status === 'CANCELLED') {
          throw new Error(`Booking "${booking.pnr}" is already cancelled.`);
        }

        booking.status = 'CANCELLED';
        const train = trains.find((t) => t.id === booking.trainId);
        if (train) {
          train.availableSeats += 1;
        }
        return booking;
      },
    },
  },
});

const schema = new GraphQLSchema({
  query: RootQuery,
  mutation: RootMutation,
});

const app = express();
app.use('/graphql', graphqlHTTP({ schema, graphiql: true }));
app.get('/', (req, res) => res.redirect('/graphql'));

app.listen(PORT, () => {
  console.log(`Railway Ticket Booking GraphQL API running at http://localhost:${PORT}/graphql`);
});
