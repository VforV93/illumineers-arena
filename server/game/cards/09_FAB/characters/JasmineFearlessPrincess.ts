import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { KeywordName, PhaseName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class JasmineFearlessPrincess extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '178_FAB',
            internalName: 'jasmine_fearless princess',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addConstantAbility({
            title: '[TAKE THE LEAP] During your turn, this character gains Evasive.',
            condition: (context) => context.game.currentPhase === PhaseName.Action && context.source.owner === context.game.actionPhaseActivePlayer,
            ongoingEffect: AbilityHelper.ongoingEffects.gainKeyword(KeywordName.Evasive)
        });

        registrar.addActionAbility({
            title: '[NOW\'S MY CHANCE] Choose and discard a card — This character gains Challenger +3 this turn.',
            cost: [AbilityHelper.costs.discardCardFromOwnHand()],
            immediateEffect: AbilityHelper.immediateEffects.forThisTurnCardEffect((context) => ({
                target: context.source,
                effect: AbilityHelper.ongoingEffects.gainKeyword({ keyword: KeywordName.Challenger, amount: 3 })
            }))
        });
    }
}
