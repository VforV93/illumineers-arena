import { CharacterCard } from '../../../core/card/CharacterCard';


// rules_text: <Shift> 3 {I} (You may pay 3 {I} to play this on top of one of your characters named Lilo or Stitch.) <Resist> +1 (Damage dealt to this character is reduced by 1.) <Support> (Whenever this character quests, you may add their {S} to another chosen character's {S} this turn.)

export default class LiloStitchFunLovingFriends extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '31_ATV',
            internalName: 'lilo & stitch_fun-loving friends',
        };
    }
}
