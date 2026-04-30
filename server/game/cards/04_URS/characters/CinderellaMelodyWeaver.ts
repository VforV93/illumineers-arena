import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { PlayType, Subtype } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: Singer 9 (This character counts as cost 9 to sing songs.) BEAUTIFUL VOICE Whenever this character sings a song, your other Princess characters get +1 strength this turn.

export default class CinderellaMelodyWeaver extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '4_URS',
            internalName: 'cinderella_melody weaver',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[BEAUTIFUL VOICE] Whenever this character sings a song, your other Princess characters get +1 strength this turn.',
            when: {
                onCardPlayed: (event, context) =>
                    event.card.isSong() &&
                    event.card.controller === context.source.controller &&
                    (event.playType === PlayType.PlayFromHandSing || event.playType === PlayType.PlayFromHandSingTogether) &&
                    event.context?.targets?.cost === context.source,
            },
            immediateEffect: AbilityHelper.immediateEffects.forThisTurnCardEffect((context) => ({
                target: context.source.controller.getPlayCharacters({
                    condition: (card) => card !== context.source && card.hasSomeSubtype(Subtype.Princess),
                }),
                effect: AbilityHelper.ongoingEffects.modifyStats({ strength: 1, willpower: 0, lore: 0, moveCost: 0, singerValue: 0 }),
            })),
        });
    }
}
