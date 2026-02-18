import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { PlayType } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: BRIGHT FUTURE Whenever this character sings a song, you may draw a card for each character you have in play.
export default class BrunoMadrigalSingingSeer extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '20_JAF',
            internalName: 'bruno madrigal_singing seer',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[BRIGHT FUTURE] Whenever this character sings a song, you may draw a card for each character you have in play.',
            optional: true,
            when: {
                onCardPlayed: (event, context) =>
                    event.card.isSong() &&
                    event.card.controller === context.source.controller &&
                    (event.playType === PlayType.PlayFromHandSing || event.playType === PlayType.PlayFromHandSingTogether) &&
                    event.context?.targets?.cost === context.source, // This is the character that sang the song.
            },
            immediateEffect: AbilityHelper.immediateEffects.draw((context) => ({
                target: context.player,
                amount: context.player.getPlayCharacters().length,
            })),
        });
    }
}

