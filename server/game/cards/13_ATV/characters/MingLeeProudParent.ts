import { CharacterCard } from '../../../core/card/CharacterCard';


// rules_text: \Biggest Fan\ If you have a character named Mei Lee in play, you pay 1 {I} less to play this character. \Follow the Music\ If you played a song this turn, you pay 1 {I} less to play this character.

export default class MingLeeProudParent extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '2_ATV',
            internalName: 'ming lee_proud parent',
        };
    }
}
