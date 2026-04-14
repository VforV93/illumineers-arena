import { CharacterCard } from '../../../core/card/CharacterCard';


// rules_text: <Shift> 3 {I} (You may pay 3 {I} to play this on top of one of your characters named Woody.) \Let's Get Movin'\ Whenever this character quests, draw a card. Then, you may play a character with cost 2 or less for free. \Everyone Gather 'Round\ Your other Toy characters get +1 {W}.

export default class WoodyJungleGuide extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '15_WIL',
            internalName: 'woody_jungle guide',
        };
    }
}
