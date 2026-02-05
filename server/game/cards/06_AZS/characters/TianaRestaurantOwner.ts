import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class TianaRestaurantOwner extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '16_AZS',
            internalName: 'tiana_restaurant owner',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title:
                '[SPECIAL RESERVATION] Whenever a character of yours is challenged while this character is exerted, the challenging character gets -3<STRENGTH> this turn unless their player pays 3<INK_COST>.',
            when: {
                onAttackDeclared: (event, context) =>
                    context.source.exerted &&
                    event.attack.targets?.some((target) => target.owner === context.source.owner),
            },
            immediateEffect: AbilityHelper.immediateEffects.chooseModalEffects((context) => {
                const challengingCharacter = context.event.attack.attacker;
                const minusStrengthEffect = AbilityHelper.immediateEffects.forThisTurnCardEffect(() => ({
                    target: challengingCharacter,
                    effect: AbilityHelper.ongoingEffects.modifyStats({
                        strength: -3,
                        willpower: 0,
                        lore: 0,
                        moveCost: 0,
                        singerValue: 0,
                    }),
                }));
                const payToPreventEffect = AbilityHelper.immediateEffects.payInkCost((ctx) => ({
                    target: ctx.player.opponent,
                    amount: 3,
                }));
                const choices =
                    context.player.opponent.readyInksCount >= 3
                        ? {
                            'Pay 3 <INK_COST> to prevent the -3 <STRENGTH>': payToPreventEffect,
                            'The challenging character gets -3 <STRENGTH> this turn': minusStrengthEffect,
                        }
                        : {
                            'The challenging character gets -3 <STRENGTH> this turn': minusStrengthEffect,
                        };
                return {
                    amountOfChoices: 1,
                    decidingPlayer: context.player.opponent,
                    choices: () => choices,
                };
            }),
        });
    }
}
