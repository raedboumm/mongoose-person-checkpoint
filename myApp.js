// Load the variables of the private .env file (MONGO_URI) into process.env
require("dotenv").config();
const mongoose = require("mongoose");

/* ------------------------------------------------------------------ */
/* 1. Installing and setting up Mongoose: connect to MongoDB Atlas     */
/* ------------------------------------------------------------------ */
mongoose.connect(process.env.MONGO_URI, { useNewUrlParser: true, useUnifiedTopology: true });

/* ------------------------------------------------------------------ */
/* 2. Create a Person schema and model                                 */
/* ------------------------------------------------------------------ */
const personSchema = new mongoose.Schema({
  name: { type: String, required: true }, // required: a person must have a name
  age: Number,
  favoriteFoods: { type: [String], default: [] } // [String] (not a plain Array) so push() is tracked without markModified
});

// The model is the constructor used to create and query "people" documents
const Person = mongoose.model("Person", personSchema);

/* ------------------------------------------------------------------ */
/* 3. Create and save a record of a model                              */
/* ------------------------------------------------------------------ */
const createAndSavePerson = (done) => {
  // Build a document instance whose fields match the schema types
  const person = new Person({ name: "Ali", age: 25, favoriteFoods: ["couscous", "pizza"] });

  // save() with a Node-style callback: (err, data)
  person.save(function (err, data) {
    if (err) return done(err);
    done(null, data);
  });
};

/* ------------------------------------------------------------------ */
/* 4. Create many records with Model.create()                          */
/* ------------------------------------------------------------------ */
const createManyPeople = (arrayOfPeople, done) => {
  // Model.create() takes an array of plain objects and saves them all
  Person.create(arrayOfPeople, function (err, people) {
    if (err) return done(err);
    done(null, people);
  });
};

/* ------------------------------------------------------------------ */
/* 5. Model.find(): all the people having a given name                 */
/* ------------------------------------------------------------------ */
const findPeopleByName = (personName, done) => {
  Person.find({ name: personName }, function (err, people) {
    if (err) return done(err);
    done(null, people); // always an array, possibly empty
  });
};

/* ------------------------------------------------------------------ */
/* 6. Model.findOne(): one person with a given food in favoriteFoods   */
/* ------------------------------------------------------------------ */
const findOneByFood = (food, done) => {
  // Matching a value against an array field finds documents whose array contains it
  Person.findOne({ favoriteFoods: food }, function (err, person) {
    if (err) return done(err);
    done(null, person); // a single document, or null
  });
};

/* ------------------------------------------------------------------ */
/* 7. Model.findById(): the (only!) person with a given _id            */
/* ------------------------------------------------------------------ */
const findPersonById = (personId, done) => {
  Person.findById(personId, function (err, person) {
    if (err) return done(err);
    done(null, person);
  });
};

/* ------------------------------------------------------------------ */
/* 8. Classic update: find, edit, then save                            */
/* ------------------------------------------------------------------ */
const findEditThenSave = (personId, done) => {
  const foodToAdd = "hamburger";

  Person.findById(personId, function (err, person) {
    if (err) return done(err);
    if (!person) return done(new Error("Person not found: " + personId));

    person.favoriteFoods.push(foodToAdd); // edit the document in memory

    // save() inside the find callback, so we save the document we just found
    person.save(function (err, updatedPerson) {
      if (err) return done(err);
      done(null, updatedPerson);
    });
  });
};

/* ------------------------------------------------------------------ */
/* 9. New update: Model.findOneAndUpdate()                             */
/* ------------------------------------------------------------------ */
const findAndUpdate = (personName, done) => {
  const ageToSet = 20;

  // { new: true } returns the updated document instead of the original one
  Person.findOneAndUpdate({ name: personName }, { age: ageToSet }, { new: true }, function (err, updatedPerson) {
    if (err) return done(err);
    done(null, updatedPerson);
  });
};

/* ------------------------------------------------------------------ */
/* 10. Delete one document: Model.findByIdAndRemove()                  */
/* ------------------------------------------------------------------ */
const removeById = (personId, done) => {
  Person.findByIdAndRemove(personId, function (err, removedPerson) {
    if (err) return done(err);
    done(null, removedPerson); // the removed document
  });
};

/* ------------------------------------------------------------------ */
/* 11. Delete many documents: Model.remove()                           */
/* ------------------------------------------------------------------ */
const removeManyPeople = (done) => {
  const nameToRemove = "Mary";

  // remove() returns the outcome ({ acknowledged, deletedCount }), not the documents
  Person.remove({ name: nameToRemove }, function (err, result) {
    if (err) return done(err);
    done(null, result);
  });
};

/* ------------------------------------------------------------------ */
/* 12. Chain search query helpers                                      */
/* ------------------------------------------------------------------ */
const queryChain = (done) => {
  const foodToSearch = "burrito";

  Person.find({ favoriteFoods: foodToSearch }) // people who like burritos
    .sort({ name: 1 }) // sort by name, ascending
    .limit(2) // keep only two documents
    .select({ age: 0 }) // hide the age field
    .exec(function (err, people) {
      if (err) return done(err);
      done(null, people);
    });
};

/* Export everything so index.js (or a test runner) can use it */
module.exports = {
  mongoose,
  PersonModel: Person,
  createAndSavePerson,
  createManyPeople,
  findPeopleByName,
  findOneByFood,
  findPersonById,
  findEditThenSave,
  findAndUpdate,
  removeById,
  removeManyPeople,
  queryChain
};
