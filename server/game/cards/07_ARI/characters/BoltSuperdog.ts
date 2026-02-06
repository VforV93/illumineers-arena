import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, EventName, GainLoreType, Subtype, ZoneName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class BoltSuperdog extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '4_ARI',
            internalName: 'bolt_superdog'
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[MARK OF POWER] Whenever you ready this character, gain 1 lore for each other undamaged character you have in play.',
            when: {
                [EventName.OnCardReadied]: (event, context) => event.card === context.source
            },
            immediateEffect: AbilityHelper.immediateEffects.gainLore((context) => {
                const undamagedCount = context.source.owner
                    .getPlayCharacters()
                    .filter((card) => card !== context.source && card.damage === 0).length;
                return {
                    type: GainLoreType.Other,
                    loreAmount: undamagedCount
                };
            })
        });

        registrar.addActionAbility({
            title: '[BOLT STARE] <EXERT> — Banish chosen Illusion character.',
            cost: AbilityHelper.costs.exhaustSelf(),
            targetResolver: {
                cardTypeFilter: CardType.Character,
                zoneFilter: ZoneName.Character,
                cardCondition: (card) => card.isCharacter() && card.hasSomeSubtype(Subtype.Illusion),
                immediateEffect: AbilityHelper.immediateEffects.defeat()
            }
        });
    }
}
