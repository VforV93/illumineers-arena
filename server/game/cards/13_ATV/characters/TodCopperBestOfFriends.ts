import { CharacterCard } from '../../../core/card/CharacterCard';


// rules_text: <Shift> 2 {I} (You may pay 2 {I} to play this on top of one of your characters named Tod or Copper.) <Evasive> (Only characters with Evasive can challenge this character.)

export default class TodCopperBestOfFriends extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '94_ATV',
            internalName: 'tod & copper_best of friends',
        };
    }
}
