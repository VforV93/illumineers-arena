import { CharacterCard } from '../../../core/card/CharacterCard';


// rules_text: <Shift> 5 {I} (You may pay 5 {I} to play this on top of one of your characters named Darkwing Duck or Launchpad.) <Ward> (Opponents can't choose this character except to challenge.) \Victory Pose\ During your turn, whenever this character banishes another character in a challenge, gain 2 lore.

export default class DarkwingDuckLaunchpadStCanardSFinest extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '165_ATV',
            internalName: 'darkwing duck & launchpad_st. canard\'s finest',
        };
    }
}
