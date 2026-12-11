// Runs every checkpoint function in order, prints its result and checks it.
// Usage: npm start   (needs MONGO_URI in .env)
const assert = require("assert");
const { promisify } = require("util");
const app = require("./myApp");

// Turn the callback-style (done) functions into promises so they can run one after another
const run = (fn, ...args) => promisify(fn)(...args);
const show = (title, data) => console.log(`\n=== ${title} ===\n`, JSON.stringify(data, null, 2));

const arrayOfPeople = [
  { name: "Mary", age: 30, favoriteFoods: ["burrito", "salad"] },
  { name: "Mary", age: 22, favoriteFoods: ["pasta"] },
  { name: "Ahmed", age: 41, favoriteFoods: ["burrito", "lablabi"] },
  { name: "Sarra", age: 19, favoriteFoods: ["burrito"] },
  { name: "John", age: 35, favoriteFoods: ["steak"] }
];

(async () => {
  try {
    await app.PersonModel.deleteMany({}); // start from an empty collection so the run can be repeated

    const saved = await run(app.createAndSavePerson);
    show("createAndSavePerson", saved);
    assert.strictEqual(saved.name, "Ali");

    const created = await run(app.createManyPeople, arrayOfPeople);
    show("createManyPeople", created);
    assert.strictEqual(created.length, 5);

    const marys = await run(app.findPeopleByName, "Mary");
    show("findPeopleByName('Mary')", marys);
    assert.strictEqual(marys.length, 2);

    const pastaLover = await run(app.findOneByFood, "pasta");
    show("findOneByFood('pasta')", pastaLover);
    assert.ok(pastaLover.favoriteFoods.includes("pasta"));

    const byId = await run(app.findPersonById, saved._id);
    show("findPersonById", byId);
    assert.strictEqual(String(byId._id), String(saved._id));

    const edited = await run(app.findEditThenSave, saved._id);
    show("findEditThenSave (add hamburger)", edited);
    assert.ok(edited.favoriteFoods.includes("hamburger"));

    const updated = await run(app.findAndUpdate, "John");
    show("findAndUpdate('John') -> age 20", updated);
    assert.strictEqual(updated.age, 20);

    const removed = await run(app.removeById, saved._id);
    show("removeById", removed);
    assert.strictEqual(await app.PersonModel.countDocuments({ _id: saved._id }), 0);

    const removeResult = await run(app.removeManyPeople);
    show("removeManyPeople (all Mary)", removeResult);
    assert.strictEqual(removeResult.deletedCount, 2);

    const chain = await run(app.queryChain);
    show("queryChain (burrito, sorted by name, limit 2, no age)", chain);
    assert.deepStrictEqual(chain.map((p) => p.name), ["Ahmed", "Sarra"]);
    assert.ok(chain.every((p) => p.age === undefined));

    console.log("\nAll checkpoint steps passed.");
  } catch (err) {
    console.error("\nFAILED:", err);
    process.exitCode = 1;
  } finally {
    await app.mongoose.disconnect();
  }
})();
