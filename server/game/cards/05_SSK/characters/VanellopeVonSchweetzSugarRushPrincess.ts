// rules_text: I HEREBY DECREE Whenever you play another Princess character, all opposing characters get -1 <STRENGTH> until the start of your next turn.

import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { Subtype } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class VanellopeVonSchweetzSugarRushPrincess extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '19_SSK',
            internalName: 'vanellope von schweetz_sugar rush princess',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[I HEREBY DECREE] Whenever you play another Princess character, all opposing characters get -1 <STRENGTH> until the start of your next turn.',
            when: {
                onCardPlayed: (event, context) =>
                    event.card.controller === context.source.controller &&
                    event.card !== context.source &&
                    event.card.isCharacter() &&
                    event.card.hasSomeSubtype(Subtype.Princess),
            },
            immediateEffect: AbilityHelper.immediateEffects.cardLastingEffectUntilStartOfNextTurn((context) => ({
                target: context.player.opponent.getPlayCharacters(),
                targetPlayer: context.source.owner,
                effect: AbilityHelper.ongoingEffects.modifyStats({
                    strength: -1,
                    willpower: 0,
                    lore: 0,
                    moveCost: 0,
                    singerValue: 0,
                }),
            })),
        });
    }
}
