import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { PhaseName, Subtype } from '../../../core/Constants';
import { DefeatCardSystem } from '../../../gameSystems/DefeatCardSystem';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class NickWildePersistentInvestigator extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '187_WHI',
            internalName: 'nick wilde_persistent investigator'
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[CASE CLOSED] During your turn, whenever one of your Detective characters banishes another character in a challenge, draw a card.',
            when: {
                onCardBanished: (event, context) => {
                    const defeatingCard = DefeatCardSystem.defeatSourceCard(event);
                    return event.isDefeatedByAttacker &&
                      context.game.currentPhase === PhaseName.Action &&
                      context.source.owner === context.game.actionPhaseActivePlayer &&
                      defeatingCard?.controller === context.player &&
                      defeatingCard.isCharacter() &&
                      defeatingCard.hasSomeSubtype(Subtype.Detective) &&
                      event.defeatSource?.attack?.targets?.some((target) => target.isCharacter());
                }
            },
            immediateEffect: AbilityHelper.immediateEffects.draw()
        });
    }
}
