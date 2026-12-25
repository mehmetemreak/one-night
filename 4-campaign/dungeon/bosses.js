/* The five rooms, weakest objection first. Built from the tribunal's reports in ../tribunal.
   k: holds (no damage) | partly (-1) | fails (-2) | concede (safe, rewrites the claim through `cut`) */
window.BOSSES = [
{ name: 'The Assessor', p: {a:'#c7a5e8',c:'#fffdf5',d:'#2f9d8f',k:'#101418'},
  g: ["..a..a..","..c..c..","...a.a..","....aaaa","..aaaaaa",".aaacccc",".aaccccc","aaacccdd","aaaccddk","aaaccddk","aaacccdd",".aaccccc",".aaacccc","..aaaaaa","...akcka","....aaaa"],
  rounds: [
  { say: 'Nobody ever paid the price you tax. You look at a house and GUESS what the bare ground is worth. Guess a little too high, and you have taxed the house somebody built.', opts: [
    {k:'holds', t:'Set the rate well below the full rent, and let owners appeal to someone independent.', why:'The margin keeps your mistakes off the building. Courts estimate damages every day, and libertarians accept that. The price is that you collect less than your own theory says is owed.'},
    {k:'partly', t:'Valuers are good at this now.', why:'Good, not perfect. Research from the Lincoln Institute found that the method chosen can change the estimate, and that dense city centres are especially hard. Skill shrinks the error, but doesn’t remove it.'},
    {k:'fails', t:'Let every owner name the value, and trust the number.', why:'Whoever sets their own bill sets it low. Now honest owners pay for the others.'},
    {k:'concede', t:'Fine. I’ll only claim it for a charge set below the full rent.', cut:{size:'it is set below the full rent'}, why:'Safe. You lose the grand version, where the whole rent is collected, and keep one that can survive a bad guess.'}]},
  { say: 'An old woman lives in a small house. The city grew rich around her. She has a valuable site, no money, and has done nothing new. Does she lose the house?', opts: [
    {k:'holds', t:'No. The bill can wait until the house is sold or inherited.', why:'Nothing in your principle says the debt is due this month. Deferral answers the eviction, and the debt stays a debt.'},
    {k:'partly', t:'Cases like hers are rare.', why:'Rare isn’t never, and the Assessor asked about principle. One case is enough to need an answer.'},
    {k:'fails', t:'Yes. Somebody else would use the site better.', why:'You just let usefulness to others overrule a person. That argument can take anything from anyone, wages included.'}]}]},
{ name: 'The Last Buyer', p: {a:'#e8f4f4',d:'#ff6b94',k:'#0a272c'},
  g: ["....aaaa","..aaaaaa",".aaaaaaa",".aaaaaaa",".aaakkaa",".aaakkaa",".aaaaaaa",".aadaaak","aaaaaaak","aaaaaaaa",".aaaaaaa",".aaaaaaa",".aaaaaaa",".aaaaaaa",".a.aa.aa","....a..a"],
  rounds: [
  { say: 'I paid 200,000 for this site last month, from wages I had already been taxed on. Your tax takes the rent, so now it’s worth almost nothing. The man who sold it to me enjoyed the rent for thirty years, and owes you nothing.', opts: [
    {k:'concede', t:'You’re right about how it arrives. It has to be phased in, or spare what you already paid.', cut:{owners:'it doesn’t fall without warning on recent buyers'}, why:'Safe. It costs a great deal of revenue, but it stops you from seizing the very wages you came here to protect.'},
    {k:'partly', t:'You bought a bad title. Good faith doesn’t make it good.', why:'Close to Henry George’s answer: landholders are owed no compensation. It explains why the buyer can’t keep the rent for ever. It doesn’t explain why the buyer alone pays, and the seller walks away.'},
    {k:'partly', t:'That’s a complaint about introducing the tax, not about the tax.', why:'True of a world that always had it. But every real proposal is an introduction.'},
    {k:'fails', t:'Everyone loses money when laws change.', why:'That sentence defends every confiscation in history. You need a reason that fits this one.'}]},
  { say: 'And the value I FOUND? This was a ditch. I was the one who saw what it could be.', opts: [
    {k:'holds', t:'Then the tax may be clumsy. Clumsy isn’t contradictory.', why:'Exactly the right distance. Discovery is an argument about efficiency. Your claim is about consistency, and that survives a tax with side effects.'},
    {k:'partly', t:'We’ll reward the finders and charge for the rest.', why:'Fair, but somebody has to separate what was found from what was given. You have met the Assessor.'},
    {k:'fails', t:'The supply of land is fixed, so the tax distorts nothing.', why:'The textbook answer, and the ghost has read the reply. Gochenour and Caplan model the search for new uses of land: tax what is found, and people look less.'}]}]},
{ name: 'The Chest Marked TAX', p: {a:'#b56a35',b:'#5e3018',c:'#fffdf5',d:'#d9b23a',e:'#ff6b94',k:'#160c08'},
  g: ["........","...bbbbb","..baaaaa",".baaaaaa",".baakkaa",".baakcaa",".baaaaaa",".bdddddd",".cbcbcbc",".kkkkkkk",".kkkeeee",".cbcbcee",".bddddee",".baaaaee",".baaaaaa",".bbbbbbb"],
  rounds: [
  { say: 'You say the owner OWES this money, so collecting it takes nothing that was theirs. Lovely. Then it’s a debt, not a tax. Didn’t you come here to defend a tax?', opts: [
    {k:'holds', t:'By “tax” I mean any compulsory payment the state collects. A debt can be one.', why:'It holds, as long as you never switch the meaning again. But notice what you’ve let in: other enforced debts are taxes now too. Something further down heard that.'},
    {k:'partly', t:'That’s just a word.', why:'It’s a word in your sword. If it means one thing at the handle and another at the tip, the blade bends.'},
    {k:'fails', t:'A tax takes what belongs to someone else. This one is the exception.', why:'If a tax takes what is theirs, and this doesn’t, then this isn’t a tax. The lid closes on your hand.'}]},
  { say: 'A debt, then! Owed to WHOM? To the people shut out of the land. I’ve read that list twice, and I don’t see a treasury on it.', opts: [
    {k:'concede', t:'Then the money goes to them, in equal shares. The state only collects it.', cut:{money:'the proceeds go to the people excluded'}, why:'Safe, and the critics’ own best repair. The price: this no longer pays for the state. Even courts and police would need a separate argument.'},
    {k:'partly', t:'The community made the value, so the community gets it.', why:'Which community? The people who raised the value rarely match a tax district. And other people’s demand raises wages and paintings too: Rothbard asked about Rembrandts.'},
    {k:'fails', t:'The state will spend it for everyone’s good.', why:'If good spending makes a taking fine, every tax is fine. You’ve defended all of them at once.'}]}]},
{ name: 'The First Owner', p: {a:'#f0ead6',b:'#8a2036',d:'#d9b23a',k:'#101418'},
  g: ["..d..d.d","..dd.ddd","..dddddd","..aaaaaa",".aaaaaaa",".aakkaaa",".aakkaaa",".aaaaaak","..aaaaaa","...akaka","...akaka","....aaaa","..bbbbaa",".bbbbbbb",".bbabbbb",".bbabbbb"],
  rounds: [
  { say: 'This ground belonged to nobody. I used it first, so it’s mine, and so is what it’s worth. I took nothing from anyone and I owe nothing to anyone. On MY principles, your tax is the contradiction.', opts: [
    {k:'holds', t:'I said a libertarian CAN defend it. I didn’t say you could.', why:'“A libertarian” can mean “some libertarian”, and one who thinks land is owed for will do. It holds. But remember this move, because the next question uses it against you.'},
    {k:'partly', t:'First use earns you what you built, not the bare site for ever.', why:'A serious reason to think him wrong. But your sword says “contradicting”, and a man can be wrong and perfectly consistent.'},
    {k:'fails', t:'Then you’re not a real libertarian.', why:'If a libertarian is by definition someone who agrees with you, your claim is true and says nothing.'},
    {k:'concede', t:'Then I speak only for those who think landholders owe the people they exclude.', cut:{who:'a libertarian who thinks landholders owe those they exclude'}, why:'Safe. The hidden premise is now on the blade, where everyone can see it, and everyone can reject it.'}]},
  { say: 'My cousin runs a very small state. She says people may be made to pay for the protection they get. To her, property is strong, but not absolute. So tell me, where is HER contradiction?', opts: [
    {k:'concede', t:'There isn’t one. I speak for those who think earnings are untouchable.', cut:{who:'a libertarian who thinks earnings are untouchable, but that landholders owe those they exclude,'}, why:'Safe, and expensive. Eric Mack argues for something close to the cousin’s view, and you’ve just stopped speaking for him.'},
    {k:'partly', t:'Once protection justifies taking earnings, nothing stops the next good cause.', why:'That may show her view is unstable. Unstable isn’t inconsistent: she never held the rule you accuse her of breaking.'},
    {k:'fails', t:'Taxing earnings is theft, so she contradicts herself.', why:'That’s your premise, not hers. Nobody contradicts themselves by disagreeing with you.'}]}]},
{ name: 'The Hydra of Only', p: {a:'#4fae6a',b:'#2c6e45',c:'#ffe14d',d:'#ff6b94'},
  g: ["......aa",".....aaa",".aa..aca","aaaa.aaa","acaa..aa","aaaa..aa","dda...aa",".aa...aa",".aaa..aa","..aaa.aa","...aaaaa","...aabbb","..aaabbb","..aaabbb",".aaaabbb",".aa..aa."],
  rounds: [
  { say: 'You may charge people for holding what nobody made? GOOD. Then charge for minerals. Charge for radio waves. Cut one of us off and see.', opts: [
    {k:'concede', t:'Then I defend the whole family: a charge on natural resources.', cut:{what:'A charge on natural resources'}, why:'Safe, and one head is gone. Your principle was never about land. It was about what nobody made.'},
    {k:'partly', t:'To an economist, those ARE land.', why:'It saves you, barely. But then the blade should say “natural resources”, and it still says “land value”.'},
    {k:'fails', t:'Land is special.', why:'Say why. Nobody made it, and holding it shuts others out? So it is with minerals. The reason that lets land in can’t keep them out.'}]},
  { say: 'Two more of us! You pay for what you take without asking. Smoke in my lungs was taken without asking. Charge for THAT, and what happens to your favourite word?', opts: [
    {k:'concede', t:'It goes. Mine isn’t the only one.', cut:{only:'one of the few taxes'}, why:'The Hydra dies of agreement. It took one word, and it was the one that made the sentence exciting.'},
    {k:'partly', t:'That’s damages, not a tax.', why:'The best reply there is, and it cuts both ways. If paying for harm isn’t a tax, then paying for exclusion isn’t either, and your sword defends nothing. Count both or neither. You may keep the word, bleeding.'},
    {k:'fails', t:'Pollution has nothing to do with property.', why:'Lungs and fields are exactly what a libertarian says you own.'}]}]}
];
window.VERDICT = 'Four critics worked on this claim without seeing one another. Three put “only” at the top of their list, and none of the four found support for it.';
window.SOURCES = [
['The replies and verdicts are arguments, not quotations. The critics worked from abstracts, excerpts and search results, not full texts, so check the originals before you cite them.'],
['Michael Huemer, “2 Taxes That Aren’t Theft”','https://fakenous.substack.com/p/2-taxes-that-arent-theft','A libertarian who pairs land taxes with pollution taxes. (The Hydra)'],
['Bryan Caplan, “Huemer’s Two Taxes”','https://www.econlib.org/huemers-two-taxes/','He replies that both are theft. (The Hydra)'],
['Murray Rothbard, “The Single Tax: Economic and Moral Implications” (1957)','https://mises.org/library/single-tax-economic-and-moral-implications','First use gives full title. (The First Owner)'],
['Eric Mack, “Nozickian Arguments for the More-Than-Minimal State” (2011)','https://www.cambridge.org/core/books/cambridge-companion-to-nozicks-anarchy-state-and-utopia/nozickian-arguments-for-the-morethanminimal-state/5A86AC8C562FCA34E16FD02FE6832287','A state that makes some people buy its protection. (The cousin)'],
['Murray Rothbard, “A Reply to Georgist Criticisms”','https://staticweb.hum.uu.nl/susanne.k.langer/rothbardreplytogeorgists.html','The question about Rembrandts. (The Chest)'],
['Henry George, Progress and Poverty, Book VII, ch. 3','https://standardebooks.org/ebooks/henry-george/progress-and-poverty/text/chapter-7-3','No compensation for landholders. (The Last Buyer)'],
['Zachary Gochenour and Bryan Caplan, “An Entrepreneurial Critique of Georgism” (2013)','https://doi.org/10.1007/s11138-013-0218-8','Finding new uses of land takes effort. (The Last Buyer)'],
['Høj, Jørgensen and Schou, “Land Tax Changes and Full Capitalisation” (2018)','https://doi.org/10.1111/1475-5890.12163','In Denmark, whoever owned the land on the day bore the whole change. A later study of the same reform disagrees. (The Last Buyer)'],
['Lincoln Institute, “Improving the Accuracy of Downtown Land Assessments”','https://www.lincolninst.edu/publications/working-papers/improving-accuracy-downtown-land-assessments/','Why city centres are hard to value. (The Assessor)']
];
