import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { AbilityRestriction } from '../../../core/Constants';
import { DefeatCardSystem } from '../../../gameSystems/DefeatCardSystem';
import { DefeatSourceType } from '../../../IDamageOrDefeatSource';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';
import type { IPlayCardActionProperties } from '../../../core/ability/PlayCardAction';
import { PlayCharacterAction } from '../../../actions/PlayCharacterAction';

// rules_text: ALL TIED UP This character enters play exerted and can't ready at the start of your turn. BREAK FREE During your turn, whenever one of your other characters banishes another character in a challenge, you may ready this character.

export default class GustavTheGiantTerrorOfTheKingdom extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '173_INK',
            internalName: 'gustav the giant_terror of the kingdom',
        };
    }

    public override buildPlayCardAction(properties: IPlayCardActionProperties) {
        return new PlayCharacterAction(this.game, this, {
            ...properties,
            entersExerted: true,
        });
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addConstantAbility({
            title: '[ALL TIED UP] This character enters play exerted and can\'t ready at the start of your turn.',
            matchTarget: (card, context) => card === context.source,
            ongoingEffect: AbilityHelper.ongoingEffects.cardCannot({ cannot: AbilityRestriction.DoesNotReadyDuringRegroup }),
        });

        registrar.addTriggeredAbility({
            title: '[BREAK FREE] During your turn, whenever one of your other characters banishes another character in a challenge, you may ready this character.',
            optional: true,
            when: {
                onCardBanished: (event, context) => {
                    const attacker = DefeatCardSystem.defeatSourceCard(event);
                    return (
                        context.source.controller === context.game.actionPhaseActivePlayer &&
                        event.isDefeatedByAttacker &&
                        event.defeatSource?.type === DefeatSourceType.Attack &&
                        attacker?.isCharacter() === true &&
                        attacker !== context.source &&
                        attacker.controller === context.source.controller
                    );
                },
            },
            immediateEffect: AbilityHelper.immediateEffects.ready((context) => ({ target: context.source })),
        });
    }
}
