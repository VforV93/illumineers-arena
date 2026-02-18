import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, DamageCounterType, RelativePlayer, ZoneName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: AND MEAN — Move 1 damage counter from this character to chosen opposing character.
export default class NeroFearsomeCrocodile extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '65_JAF',
            internalName: 'nero_fearsome crocodile',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addActionAbility({
            title: '[AND MEAN] <EXERT> — Move 1 damage counter from this character to chosen opposing character.',
            cost: AbilityHelper.costs.exhaustSelf(),
            targetResolver: {
                cardTypeFilter: CardType.Character,
                controller: RelativePlayer.Opponent,
                zoneFilter: ZoneName.Character,
                immediateEffect: AbilityHelper.immediateEffects.sequential((context) => {
                    if ((context.source.damage ?? 0) <= 0) {
                        return [];
                    }
                    return [
                        AbilityHelper.immediateEffects.heal({ target: context.source, amount: 1 }),
                        AbilityHelper.immediateEffects.damageCounter({ type: DamageCounterType.Move, amount: 1, target: context.target }),
                    ];
                }),
            },
        });
    }
}

