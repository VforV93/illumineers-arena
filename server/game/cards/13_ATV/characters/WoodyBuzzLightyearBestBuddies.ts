import { CharacterCard } from '../../../core/card/CharacterCard';


// rules_text: <Shift> 5 {I} (You may pay 5 {I} to play this on top of one of your characters named Woody or Buzz Lightyear.) \To Infinity . . .\ When you play this character, if chosen opponent has more cards in their hand than you, draw cards until you have the same number. \. . . And Beyond!\ Whenever this character quests, you may play a card with cost 2 or less for free.

export default class WoodyBuzzLightyearBestBuddies extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '28_ATV',
            internalName: 'woody & buzz lightyear_best buddies',
        };
    }
}
