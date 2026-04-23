import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { AbilityRestriction, CardType, RelativePlayer } from '../../../core/Constants';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: <Evasive> (Only characters with Evasive can challenge this character.) \Neutralize\ Opposing items can't ready at the start of their players' turns.

export default class VincenzoSantoriniOnTheRun extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '124_WIL',
            internalName: 'vincenzo santorini_on the run',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addConstantAbility({
            title: '[Neutralize] Opposing items can\'t ready at the start of their players\' turns.',
            targetCardTypeFilter: CardType.Item,
            targetController: RelativePlayer.Opponent,
            matchTarget: (card, context) => card.isItem() && card.controller !== context.source.controller,
            ongoingEffect: AbilityHelper.ongoingEffects.cardCannot({ cannot: AbilityRestriction.DoesNotReadyDuringRegroup }),
        });
    }
}
