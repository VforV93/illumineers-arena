import AbilityHelper from '../../../AbilityHelper';
import { ItemCard } from '../../../core/card/ItemCard';
import { KeywordName } from '../../../core/Constants';
import { DefeatCardSystem } from '../../../gameSystems/DefeatCardSystem';
import { DefeatSourceType } from '../../../IDamageOrDefeatSource';
import type { IInPlayCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

// rules_text: GET THOSE SCURVY BRATS! During your turn, whenever one of your characters banishes another character in a challenge, you may pay 1 to draw a card. LET'S HAVE AT IT! Your characters named Captain Hook gain Challenger +1. (They get +1 while challenging.)

export default class CaptainHookSRapier extends ItemCard {
    protected override getImplementationId () {
        return {
            id: '199_INK',
            internalName: 'captain hook\'s rapier',
        };
    }

    public override setupCardAbilities(registrar: IInPlayCardAbilityRegistrar<this>) {
        registrar.addTriggeredAbility({
            title: '[GET THOSE SCURVY BRATS!] During your turn, whenever one of your characters banishes another character in a challenge, you may pay 1 to draw a card.',
            optional: true,
            when: {
                onCardBanished: (event, context) => {
                    const attacker = DefeatCardSystem.defeatSourceCard(event);
                    return (
                        context.source.controller === context.game.actionPhaseActivePlayer &&
                        event.isDefeatedByAttacker &&
                        event.defeatSource?.type === DefeatSourceType.Attack &&
                        attacker?.isCharacter() === true &&
                        attacker.controller === context.source.controller
                    );
                },
            },
            cost: [AbilityHelper.costs.abilityActivationResourceCost(1)],
            immediateEffect: AbilityHelper.immediateEffects.draw({ amount: 1 }),
        });

        registrar.addConstantAbility({
            title: '[LET\'S HAVE AT IT!] Your characters named Captain Hook gain Challenger +1.',
            matchTarget: (card, context) =>
                card.isCharacter() &&
                card.controller === context.source.controller &&
                card.hasName('Captain Hook'),
            ongoingEffect: AbilityHelper.ongoingEffects.gainKeyword({ keyword: KeywordName.Challenger, amount: 1 }),
        });
    }
}
