# Checkpoint: MongoDB & Mongoose

CRUD operations on a `Person` model with Mongoose. Every function uses Node-style callbacks `(err, data)`, as the checkpoint asks.

## Files

| File | Content |
|---|---|
| [`myApp.js`](myApp.js) | Connection, `Person` schema and model, and all the checkpoint functions (commented) |
| [`index.js`](index.js) | Runs every function in order, prints the results and checks them with `assert` |
| [`.env.example`](.env.example) | Template for the private `.env` file |

## Setup

```bash
npm install
cp .env.example .env    # then put your MongoDB Atlas URI in .env
npm start
```

`.env` must contain your Atlas URI in quotes, with no spaces around `=`:

```
MONGO_URI="mongodb+srv://<user>:<password>@<cluster>.mongodb.net/<database>"
```

`.env` is listed in `.gitignore`, so it is never committed.

> **Why Mongoose 6?** The checkpoint uses callbacks, `Model.remove()` and `findByIdAndRemove()`. Mongoose 7 and later removed all three, so `package.json` pins `mongoose@6`.

## Person prototype

| Field | Type | Rules |
|---|---|---|
| `name` | String | required |
| `age` | Number | |
| `favoriteFoods` | [String] | default `[]` |

`favoriteFoods` is declared as `[String]` rather than a plain `Array`. That way `push()` is tracked automatically and `markModified()` isn't needed.

## Checkpoint steps → functions in `myApp.js`

| Step | Function | Mongoose method |
|---|---|---|
| Create and save a record | `createAndSavePerson(done)` | `new Person(...)` + `document.save()` |
| Create many records | `createManyPeople(arrayOfPeople, done)` | `Model.create()` |
| Search by name | `findPeopleByName(personName, done)` | `Model.find()` |
| One person with a given food | `findOneByFood(food, done)` | `Model.findOne()` |
| Search by `_id` | `findPersonById(personId, done)` | `Model.findById()` |
| Find, edit, then save | `findEditThenSave(personId, done)` | `findById()` + `push("hamburger")` + `save()` |
| Set age to 20 by name | `findAndUpdate(personName, done)` | `Model.findOneAndUpdate(..., { new: true })` |
| Delete one by `_id` | `removeById(personId, done)` | `Model.findByIdAndRemove()` |
| Delete all "Mary" | `removeManyPeople(done)` | `Model.remove()` |
| Burrito lovers, sorted, 2 results, no age | `queryChain(done)` | `.find().sort().limit().select().exec()` |

## Test run

`npm start` was run against MongoDB 8.0 and ended with:

```
All checkpoint steps passed.
```
