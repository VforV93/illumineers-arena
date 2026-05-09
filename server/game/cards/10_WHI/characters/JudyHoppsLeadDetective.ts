import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { KeywordName, Subtype } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class JudyHoppsLeadDetective extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '150_WHI',
            internalName: 'judy hopps_lead detective'
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        this.addPrintedTextAbility({
            name: '[LATERAL THINKING]',
            text: 'During your turn, your Detective characters gain Alert and Resist +2.'
        });

        const isPlayersTurn = (context) => context.source.owner === context.game.actionPhaseActivePlayer;
        const matchDetectives = (card, context) => card.owner === context.source.owner && card.isCharacter() && card.hasSomeSubtype(Subtype.Detective);

        registrar.addConstantAbility({
            title: '[LATERAL THINKING] During your turn, your Detective characters gain Alert.',
            hideFromPanel: true,
            condition: isPlayersTurn,
            matchTarget: matchDetectives,
            ongoingEffect: AbilityHelper.ongoingEffects.gainKeyword({ keyword: KeywordName.Alert })
        });

        registrar.addConstantAbility({
            title: '[LATERAL THINKING] During your turn, your Detective characters gain Resist +2.',
            hideFromPanel: true,
            condition: isPlayersTurn,
            matchTarget: matchDetectives,
            ongoingEffect: AbilityHelper.ongoingEffects.gainKeyword({ keyword: KeywordName.Resist, amount: 2 })
        });
    }
}
