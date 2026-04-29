import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, EventName, KeywordName } from '../../../core/Constants';

// rules_text: SUPERIOR SWIMMER During your turn, this character gains Evasive. (They can challenge characters with Evasive.) KEEPER OF ATLANTICA Whenever one of your locations is banished, you may put that card into your inkwell facedown and exerted.

export default class TritonYoungPrince extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '160_URS',
            internalName: 'triton_young prince',
        };
    }

    public override setupCardAbilities(registrar) {
        // SUPERIOR SWIMMER - gains Evasive during your turn
        registrar.addConstantAbility({
            title: 'SUPERIOR SWIMMER',
            condition: (context) => context.game.actionPhaseActivePlayer === context.source.controller,
            ongoingEffect: AbilityHelper.ongoingEffects.gainKeyword({ keyword: KeywordName.Evasive }),
        });

        // KEEPER OF ATLANTICA - when own location banished, may ink it
        registrar.addTriggeredAbility({
            title: 'KEEPER OF ATLANTICA',
            optional: true,
            when: {
                [EventName.OnCardBanished]: (event, context) =>
                    event.card.type === CardType.Location &&
                    event.card.controller === context.source.controller,
            },
            immediateEffect: AbilityHelper.immediateEffects.inkCard((context) => ({
                target: context.events[0]?.card,
            })),
        });
    }
}
