import { CharacterCard } from '../../../core/card/CharacterCard';


// rules_text: \Chasing Adventure\ When you play this character, if a character of yours quested this turn, draw a card.
// flavor_text: "Well, now, I can't say this was unexpected. But still, if you could just set me down gently . . ."

export default class FflewddurFflamLucklessBard extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '38_ATV',
            internalName: 'fflewddur fflam_luckless bard',
        };
    }
}
