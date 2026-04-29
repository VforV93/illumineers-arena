import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType } from '../../../core/Constants';
import * as AbilityLimit from '../../../core/ability/AbilityLimit';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';


// rules_text: \Loose Change\ {E} — You pay 1 {I} less for the next character you play this turn.
// flavor_text: "Can you hurry up, Woody? I think these flowers are aiming to break the bank, if you know what I mean!"

export default class HammPiggyBank extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '11_WIL',
            internalName: 'hamm_piggy bank',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addActionAbility({
            title: '[Loose Change] <EXERT> — You pay 1 <INK_COST> less for the next character you play this turn.',
            cost: AbilityHelper.costs.exhaustSelf(),
            immediateEffect: AbilityHelper.immediateEffects.forThisPhasePlayerEffect({
                ongoingEffectDescription: 'pay 1 less for the next character played by',
                ongoingEffectTargetDescription: 'them',
                effect: AbilityHelper.ongoingEffects.decreaseCost({
                    cardTypeFilter: CardType.Character,
                    limit: AbilityLimit.perRound(1),
                    amount: 1,
                }),
            }),
        });
    }
}
